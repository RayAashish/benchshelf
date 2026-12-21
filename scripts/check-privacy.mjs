#!/usr/bin/env node
/**
 * Privacy & offline security enforcement check.
 * Fails if:
 *  - Frontend or Rust source uses outbound fetch/XHR/WebSocket/sendBeacon or telemetry SDKs
 *  - Any npm or Cargo dependency introduces HTTP/network/telemetry/unexpected Tauri plugins
 *  - External font/CDN links appear in index.html or CSS
 *  - tauri.conf.json CSP allows remote origins or unsafe-eval
 *  - capabilities/default.json grants http, updater, shell, or unapproved opener URLs
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const rootDir = process.cwd();

const ALLOWED_TAURI_NPM_PLUGINS = new Set([
  "@tauri-apps/plugin-dialog",
  "@tauri-apps/plugin-opener",
  "@tauri-apps/plugin-store",
]);

const ALLOWED_CARGO_PLUGINS = new Set([
  "tauri-plugin-dialog",
  "tauri-plugin-opener",
  "tauri-plugin-store",
]);

const ALLOWED_CAPABILITY_PERMS = new Set([
  "core:default",
  "dialog:allow-open",
  "dialog:allow-save",
  "store:default",
  "opener:allow-open-url",
]);

export function runPrivacyChecks(baseDir = rootDir) {
  const failures = [];

  // 1. Check package.json dependencies for banned analytics/telemetry/network packages
  const pkg = JSON.parse(fs.readFileSync(path.join(baseDir, "package.json"), "utf8"));
  const allDeps = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
  };
  const bannedDeps = [
    "@sentry",
    "posthog",
    "mixpanel",
    "amplitude",
    "segment",
    "analytics",
    "google-analytics",
    "gtag",
    "plausible",
    "fathom",
    "@tauri-apps/plugin-http",
    "@tauri-apps/plugin-updater",
    "@tauri-apps/plugin-websocket",
    "axios",
    "node-fetch",
    "got",
    "undici",
    "superagent",
    "cross-fetch",
    "isomorphic-fetch",
    "socket.io",
  ];
  for (const dep of Object.keys(allDeps)) {
    const lower = dep.toLowerCase();
    if (bannedDeps.some((b) => lower.includes(b))) {
      failures.push(`Forbidden network/telemetry dependency in package.json: ${dep}`);
    }
    if (lower.startsWith("@tauri-apps/plugin-") && !ALLOWED_TAURI_NPM_PLUGINS.has(dep)) {
      failures.push(`Unapproved Tauri npm plugin in package.json: ${dep}`);
    }
  }

  // 2. Check index.html has no remote links or scripts
  const indexHtml = fs.readFileSync(path.join(baseDir, "index.html"), "utf8");
  if (/https?:\/\//i.test(indexHtml)) {
    failures.push("index.html must not reference any external http(s) URLs.");
  }

  // 3. Check tauri.conf.json CSP forbids remote origins & unsafe JS eval
  const tauriConf = JSON.parse(
    fs.readFileSync(path.join(baseDir, "src-tauri", "tauri.conf.json"), "utf8")
  );
  const csp = tauriConf?.app?.security?.csp ?? "";
  if (!csp.includes("default-src 'self'")) {
    failures.push("tauri.conf.json CSP must include \"default-src 'self'\".");
  }
  if (/(^|\s)'unsafe-eval'(\s|;|$)/.test(csp)) {
    failures.push("tauri.conf.json CSP must not allow 'unsafe-eval'.");
  }
  const urlMatches = csp.match(/https?:\/\/[^\s;'"]+/gi) ?? [];
  for (const u of urlMatches) {
    if (u !== "http://ipc.localhost" && u !== "http://asset.localhost") {
      failures.push(`tauri.conf.json CSP contains remote origin: ${u}`);
    }
  }
  if (tauriConf?.plugins?.updater) {
    failures.push("tauri.conf.json must not configure an auto-updater.");
  }
  for (const osConfName of [
    "tauri.macos.conf.json",
    "tauri.windows.conf.json",
    "tauri.linux.conf.json",
  ]) {
    const osConfPath = path.join(baseDir, "src-tauri", osConfName);
    if (!fs.existsSync(osConfPath)) continue;
    const osConf = JSON.parse(fs.readFileSync(osConfPath, "utf8"));
    if (osConf?.app?.security?.csp) {
      failures.push(`${osConfName} must not override tauri.conf.json CSP.`);
    }
    if (osConf?.plugins?.updater) {
      failures.push(`${osConfName} must not configure an auto-updater.`);
    }
  }

  // 4. Check capabilities/default.json permissions strictly against allowlist
  const caps = JSON.parse(
    fs.readFileSync(path.join(baseDir, "src-tauri", "capabilities", "default.json"), "utf8")
  );
  for (const perm of caps.permissions ?? []) {
    const id = typeof perm === "string" ? perm : (perm?.identifier ?? "");
    if (!ALLOWED_CAPABILITY_PERMS.has(id)) {
      failures.push(`Unapproved or network-capable Tauri capability permission: ${id}`);
    }
    if (id === "opener:allow-open-url") {
      const allowed = perm.allow ?? [];
      for (const entry of allowed) {
        const url = String(entry?.url ?? "");
        if (
          !url.startsWith("https://buymeacoffee.com") &&
          !url.startsWith("https://github.com/RayAashish/benchshelf/issues")
        ) {
          failures.push(
            `opener:allow-open-url may only allow Buy me a coffee or Benchshelf GitHub issues, found: ${url}`
          );
        }
      }
    }
  }

  // 5. Scan src/ for outbound network APIs or unexpected https:// URLs
  const allowedRemoteStrings = new Set([
    "https://buymeacoffee.com/benchshelf",
    "https://buymeacoffee.com/toolbox",
    "https://github.com/RayAashish/benchshelf",
    "https://github.com/RayAashish/benchshelf/issues/new",
    "https://github.com/RayAashish/benchshelf/releases",
    "http://www.w3.org/2000/svg",
    "http://asset.localhost",
    "http://ipc.localhost",
  ]);

  function walk(dir, extensions, visitor) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "target" || entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, extensions, visitor);
      } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
        visitor(full);
      }
    }
  }

  const networkPattern =
    /\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(|navigator\.sendBeacon\b/g;

  function stripStringLiterals(source) {
    return source
      .replace(/"(?:\\.|[^"\\])*"/g, '""')
      .replace(/'(?:\\.|[^'\\])*'/g, "''")
      .replace(/`(?:\\.|[^`\\])*`/g, "``");
  }

  walk(path.join(baseDir, "src"), [".ts", ".tsx", ".css"], (filePath) => {
    const rel = path.relative(baseDir, filePath);
    if (filePath.includes(".test.")) return;
    const text = fs.readFileSync(filePath, "utf8");
    const codeOnly = stripStringLiterals(text);

    if (networkPattern.test(codeOnly)) {
      failures.push(`Outbound network API usage found in ${rel}`);
    }
    networkPattern.lastIndex = 0;

    const urlHits = text.match(/https?:\/\/[^\s"'`)>?;]+/gi) ?? [];
    for (const url of urlHits) {
      if (
        allowedRemoteStrings.has(url) ||
        url.startsWith("http://localhost") ||
        url.startsWith("http://127.0.0.1") ||
        url.startsWith("https://example.com") ||
        url.startsWith("https://api.example.com") ||
        url.startsWith("http://www.w3.org/") ||
        url.startsWith("https://github.com/RayAashish/benchshelf") ||
        url.startsWith("https://travel.state.gov") ||
        url.startsWith("https://www.gov.uk") ||
        url.startsWith("https://www.canada.ca") ||
        url.startsWith("https://www.passportindia.gov.in")
      ) {
        continue;
      }
      failures.push(`Unexpected external URL "${url}" found in ${rel}`);
    }
  });

  // 6. Check Rust sources & Cargo.toml for HTTP client crates or unapproved plugins
  const cargoToml = fs.readFileSync(path.join(baseDir, "src-tauri", "Cargo.toml"), "utf8");
  for (const bannedCrate of [
    "reqwest",
    "ureq",
    "hyper",
    "surf",
    "attohttpc",
    "tauri-plugin-http",
    "tauri-plugin-updater",
    "tauri-plugin-websocket",
  ]) {
    if (cargoToml.includes(bannedCrate)) {
      failures.push(`Forbidden HTTP/updater Rust crate in Cargo.toml: ${bannedCrate}`);
    }
  }
  const cargoPlugins = cargoToml.match(/\btauri-plugin-[a-z0-9-]+/g) ?? [];
  for (const plugin of cargoPlugins) {
    if (!ALLOWED_CARGO_PLUGINS.has(plugin)) {
      failures.push(`Unapproved Tauri Rust plugin in Cargo.toml: ${plugin}`);
    }
  }

  walk(path.join(baseDir, "src-tauri", "src"), [".rs"], (filePath) => {
    const rel = path.relative(baseDir, filePath);
    const text = fs.readFileSync(filePath, "utf8");
    if (/TcpStream|UdpSocket|reqwest|ureq/.test(text)) {
      failures.push(`Network socket/HTTP client usage found in ${rel}`);
    }
  });

  return failures;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const failures = runPrivacyChecks(rootDir);
  if (failures.length > 0) {
    console.error("Privacy check failed:");
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("Privacy check passed: 100% local, zero remote runtime origins or telemetry.");
}
