#!/usr/bin/env node
/**
 * Privacy & offline security enforcement check.
 * Fails if:
 *  - Frontend or Rust source uses outbound fetch/XHR/WebSocket/sendBeacon or telemetry SDKs
 *  - External font/CDN links appear in index.html or CSS
 *  - tauri.conf.json CSP allows remote origins
 *  - capabilities/default.json grants http or unrestricted network/shell permissions
 */
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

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
    "axios",
    "node-fetch",
    "got",
  ];
  for (const dep of Object.keys(allDeps)) {
    if (bannedDeps.some((b) => dep.toLowerCase().includes(b))) {
      failures.push(`Forbidden network/telemetry dependency in package.json: ${dep}`);
    }
  }

  // 2. Check index.html has no remote links or scripts
  const indexHtml = fs.readFileSync(path.join(baseDir, "index.html"), "utf8");
  if (/https?:\/\//i.test(indexHtml)) {
    failures.push("index.html must not reference any external http(s) URLs.");
  }

  // 3. Check tauri.conf.json CSP forbids remote origins
  const tauriConf = JSON.parse(
    fs.readFileSync(path.join(baseDir, "src-tauri", "tauri.conf.json"), "utf8")
  );
  const csp = tauriConf?.app?.security?.csp ?? "";
  if (!csp.includes("default-src 'self'")) {
    failures.push("tauri.conf.json CSP must include \"default-src 'self'\".");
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

  // 4. Check capabilities/default.json permissions
  const caps = JSON.parse(
    fs.readFileSync(path.join(baseDir, "src-tauri", "capabilities", "default.json"), "utf8")
  );
  for (const perm of caps.permissions ?? []) {
    const id = typeof perm === "string" ? perm : (perm?.identifier ?? "");
    if (id.startsWith("http:") || id.startsWith("updater:") || id.startsWith("shell:")) {
      failures.push(`Forbidden Tauri capability permission: ${id}`);
    }
    if (id === "opener:allow-open-url") {
      const allowed = perm.allow ?? [];
      for (const entry of allowed) {
        if (!String(entry?.url ?? "").startsWith("https://buymeacoffee.com")) {
          failures.push(
            `opener:allow-open-url may only allow Buy me a coffee, found: ${entry?.url}`
          );
        }
      }
    }
  }

  // 5. Scan src/ and src-tauri/src/ for outbound network APIs or unexpected https:// URLs
  const allowedRemoteStrings = new Set([
    "https://buymeacoffee.com/toolbox",
    "http://www.w3.org/2000/svg",
    "https://github.com/...", // none expected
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

    // Ignore comments/strings in tool UI placeholders like "https://example.com" ONLY if not used in fetch/href
    const urlHits = text.match(/https?:\/\/[^\s"'`)>]+/gi) ?? [];
    for (const url of urlHits) {
      if (
        allowedRemoteStrings.has(url) ||
        url.startsWith("http://localhost") ||
        url.startsWith("http://127.0.0.1") ||
        url.startsWith("https://example.com") ||
        url.startsWith("https://api.example.com") ||
        url.startsWith("http://www.w3.org/")
      ) {
        continue;
      }
      failures.push(`Unexpected external URL "${url}" found in ${rel}`);
    }
  });

  // Check Rust sources & Cargo.toml for HTTP client crates or reqwest/ureq
  const cargoToml = fs.readFileSync(path.join(baseDir, "src-tauri", "Cargo.toml"), "utf8");
  for (const bannedCrate of [
    "reqwest",
    "ureq",
    "hyper",
    "surf",
    "attohttpc",
    "tauri-plugin-http",
    "tauri-plugin-updater",
  ]) {
    if (cargoToml.includes(bannedCrate)) {
      failures.push(`Forbidden HTTP/updater Rust crate in Cargo.toml: ${bannedCrate}`);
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

if (import.meta.url === `file://${process.argv[1]}`) {
  const failures = runPrivacyChecks(rootDir);
  if (failures.length > 0) {
    console.error("Privacy check failed:");
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("Privacy check passed: 100% local, zero remote runtime origins or telemetry.");
}
