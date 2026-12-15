import YAML from "yaml";
import { parseColorString } from "./colorEngine";

// ---- URLs, Query Strings & User-Agents ----

const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
  "igshid",
];

export function parseUrlBreakdown(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("Please enter a complete URL (for example https://example.com).");
  }
  const params = Array.from(url.searchParams.entries()).map(([k, v]) => `  ${k} = ${v}`);
  return [
    `Protocol: ${url.protocol}`,
    `Host: ${url.hostname}`,
    `Port: ${url.port || "(default)"}`,
    `Path: ${url.pathname}`,
    `Hash: ${url.hash || "(none)"}`,
    `Query params (${url.searchParams.size}):`,
    ...(params.length ? params : ["  (none)"]),
  ].join("\n");
}

export function cleanTrackingUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("Please enter a valid URL (for example https://example.com).");
  }
  for (const key of TRACKING_PARAMS) {
    url.searchParams.delete(key);
  }
  return url.toString();
}

export function buildUtmUrl(
  baseUrl: string,
  params: { source?: string; medium?: string; campaign?: string; term?: string; content?: string }
): string {
  let url: URL;
  try {
    url = new URL(baseUrl.trim());
  } catch {
    throw new Error("Please enter a valid destination URL (for example https://example.com).");
  }
  if (params.source) url.searchParams.set("utm_source", params.source.trim());
  if (params.medium) url.searchParams.set("utm_medium", params.medium.trim());
  if (params.campaign) url.searchParams.set("utm_campaign", params.campaign.trim());
  if (params.term) url.searchParams.set("utm_term", params.term.trim());
  if (params.content) url.searchParams.set("utm_content", params.content.trim());
  return url.toString();
}

export function parseQueryString(raw: string): string {
  const cleaned = raw.trim().replace(/^[?#]/, "");
  if (!cleaned) throw new Error("Please enter a query string or URL.");
  const qs = cleaned.includes("?") ? cleaned.split("?")[1] : cleaned;
  const params = new URLSearchParams(qs);
  const obj: Record<string, string> = {};
  params.forEach((v, k) => {
    obj[k] = v;
  });
  return JSON.stringify(obj, null, 2);
}

export function buildQueryStringFromLines(linesRaw: string, baseUrl = ""): string {
  const params = new URLSearchParams();
  for (const line of linesRaw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      params.append(trimmed.slice(0, eq).trim(), trimmed.slice(eq + 1).trim());
    }
  }
  const encoded = params.toString();
  if (!encoded) throw new Error("Add at least one key=value line.");
  const base = baseUrl.trim().replace(/\?$/, "");
  return base ? `${base}?${encoded}` : `?${encoded}`;
}

export function parseGitHubUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error(
      "Please enter a GitHub URL (for example https://github.com/RayAashish/benchshelf)."
    );
  }
  if (!url.hostname.toLowerCase().includes("github.com")) {
    throw new Error("That does not look like a github.com URL.");
  }
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) {
    throw new Error("URL must include both owner and repository name.");
  }
  const [owner, rawRepo, kind, ref, ...rest] = parts;
  const repo = rawRepo.replace(/\.git$/, "");
  return [
    `Owner: ${owner}`,
    `Repository: ${repo}`,
    `Slug: ${owner}/${repo}`,
    `Type: ${kind || "repository root"}`,
    ref ? `Ref / ID: ${ref}` : "",
    rest.length ? `Path: ${rest.join("/")}` : "",
    `SSH clone: git@github.com:${owner}/${repo}.git`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function inspectUserAgentString(ua: string): string {
  if (!ua.trim()) throw new Error("Please enter a User-Agent string.");
  const os = /Mac OS X/i.test(ua)
    ? "macOS"
    : /Windows NT/i.test(ua)
      ? "Windows"
      : /Android/i.test(ua)
        ? "Android"
        : /iPhone|iPad/i.test(ua)
          ? "iOS / iPadOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Unknown OS";
  const browser = /Edg\//i.test(ua)
    ? "Microsoft Edge"
    : /Chrome\//i.test(ua)
      ? "Chromium / Chrome"
      : /Firefox\//i.test(ua)
        ? "Mozilla Firefox"
        : /Safari\//i.test(ua)
          ? "Apple Safari"
          : "Other client";
  const formFactor = /Mobile|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop / Tablet";
  return `Browser: ${browser}\nOS: ${os}\nDevice type: ${formFactor}\nLength: ${ua.length} chars`;
}

// ---- Web, XML, YAML, SQL Formatting & Code Generators ----

export function minifyCssText(css: string): string {
  if (!css.trim()) throw new Error("Please paste CSS first.");
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

export function formatCssText(css: string): string {
  const min = minifyCssText(css);
  return min
    .replaceAll("{", " {\n  ")
    .replaceAll("}", ";\n}\n\n")
    .replaceAll(";", ";\n  ")
    .replaceAll("  ;\n", "")
    .replace(/;\n\s*\n/g, ";\n")
    .replaceAll("  }", "}")
    .replace(/;+/, ";")
    .trim();
}

export function minifyHtmlText(html: string): string {
  if (!html.trim()) throw new Error("Please paste HTML first.");
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function formatXmlOrHtml(input: string, isHtml = false): string {
  if (!input.trim()) throw new Error(`Please paste ${isHtml ? "HTML" : "XML"} first.`);
  const tokens = input
    .trim()
    .replace(/>\s+</g, "><")
    .replace(/(>)(<)(\/*)/g, "$1\n$2$3")
    .split("\n");
  let indent = 0;
  const lines: string[] = [];
  for (const tok of tokens) {
    const trimmed = tok.trim();
    if (!trimmed) continue;
    if (/^<\//.test(trimmed)) indent = Math.max(0, indent - 1);
    lines.push(`${"  ".repeat(indent)}${trimmed}`);
    const opens =
      /^<[^!?/][^>]*>$/.test(trimmed) && !trimmed.endsWith("/>") && !/<\/[^>]+>$/.test(trimmed);
    const isVoidHtml =
      isHtml &&
      /^<(br|hr|img|input|meta|link|source|area|base|col|embed|param|track|wbr)\b/i.test(trimmed);
    if (opens && !isVoidHtml) indent += 1;
  }
  return lines.join("\n");
}

export function validateXmlText(xml: string): string {
  if (!xml.trim()) throw new Error("Please paste XML to check.");
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) {
      throw new Error(`XML syntax error: ${err.textContent?.trim() || "invalid structure"}`);
    }
    return `Valid XML (${doc.documentElement.nodeName} root element).`;
  }
  // Balanced tag fallback in pure Node environment
  const stack: string[] = [];
  const stripped = xml.replace(/<\?[\s\S]*?\?>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  const tagRe = /<\/?([a-zA-Z0-9:_-]+)[^>]*?>/g;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(stripped)) !== null) {
    const full = m[0];
    const name = m[1];
    if (full.endsWith("/>")) continue;
    if (full.startsWith("</")) {
      const top = stack.pop();
      if (top !== name) throw new Error(`Mismatched closing tag </${name}>.`);
    } else {
      stack.push(name);
    }
  }
  if (stack.length > 0) throw new Error(`Unclosed XML tag <${stack[stack.length - 1]}>.`);
  return "Valid XML tag structure.";
}

export function formatYamlText(yamlRaw: string, indent = 2): string {
  if (!yamlRaw.trim()) throw new Error("Please paste YAML first.");
  let parsed: unknown;
  try {
    parsed = YAML.parse(yamlRaw);
  } catch (err) {
    throw new Error(`Invalid YAML: ${err instanceof Error ? err.message : "check indentation"}`);
  }
  return YAML.stringify(parsed, { indent });
}

const SQL_KEYWORDS = [
  "SELECT",
  "FROM",
  "WHERE",
  "AND",
  "OR",
  "INNER JOIN",
  "LEFT JOIN",
  "RIGHT JOIN",
  "JOIN",
  "ON",
  "GROUP BY",
  "HAVING",
  "ORDER BY",
  "LIMIT",
  "INSERT INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE FROM",
];

export function formatSqlQuery(sql: string, mode: "format" | "minify" = "format"): string {
  if (!sql.trim()) throw new Error("Please enter a SQL query.");
  const compact = sql.replace(/\s+/g, " ").trim();
  if (mode === "minify") return compact;
  let out = compact;
  for (const kw of SQL_KEYWORDS) {
    const re = new RegExp(`\\b${kw.replace(" ", "\\s+")}\\b`, "gi");
    out = out.replace(re, `\n${kw}`);
  }
  return out
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

export function generateSqlInClause(itemsRaw: string, quoteStrings = true): string {
  const items = itemsRaw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0) throw new Error("Enter at least one ID or value.");
  const formatted = items.map((it) =>
    quoteStrings || !/^-?\d+(\.\d+)?$/.test(it) ? `'${it.replaceAll("'", "''")}'` : it
  );
  return `IN (${formatted.join(", ")})`;
}

export function generateSqlInsert(table: string, jsonOrCsvRow: string): string {
  const cleanTable = table.trim().replace(/[^a-zA-Z0-9_]/g, "_") || "records";
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonOrCsvRow) as Record<string, unknown>;
  } catch {
    throw new Error("Enter a JSON object of column-value pairs.");
  }
  const cols = Object.keys(parsed);
  if (cols.length === 0) throw new Error("The JSON object has no columns.");
  const vals = cols.map((k) => {
    const v = parsed[k];
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    return `'${String(v).replaceAll("'", "''")}'`;
  });
  return `INSERT INTO ${cleanTable} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
}

// ---- Snippet Generators & cURL Converter (100% offline strings only) ----

export function buildRequestSnippet(
  kind: "curl" | "fetch" | "axios" | "httpie",
  opts: { method: string; url: string; header?: string; body?: string }
): string {
  const url = opts.url.trim() || "https://api.example.com/items";
  const method = opts.method.toUpperCase() || "GET";
  const body = opts.body?.trim();
  const header = opts.header?.trim() || "Content-Type: application/json";

  if (kind === "curl") {
    const parts = [`curl -X ${method} "${url}"`, `  -H "${header}"`];
    if (body && method !== "GET") parts.push(`  -d '${body.replaceAll("'", "'\\''")}'`);
    return parts.join(" \\\n");
  }
  if (kind === "httpie") {
    const parts = [`http ${method} "${url}"`, `  "${header.replace(":", ":")}"`];
    if (body && method !== "GET") parts[0] = `echo '${body}' | ${parts[0]}`;
    return parts.join(" \\\n");
  }
  const [hk, hv] = header.split(":").map((s) => s.trim());
  const headersObj = hk && hv ? `{ "${hk}": "${hv}" }` : "{}";
  if (kind === "fetch") {
    return `const response = await fetch("${url}", {\n  method: "${method}",\n  headers: ${headersObj},${body && method !== "GET" ? `\n  body: ${JSON.stringify(body)},` : ""}\n});\nconst data = await response.json();`;
  }
  return `import axios from "axios";\n\nconst { data } = await axios({\n  method: "${method.toLowerCase()}",\n  url: "${url}",\n  headers: ${headersObj},${body && method !== "GET" ? `\n  data: ${body},` : ""}\n});`;
}

export function convertCurlCommand(curlRaw: string, target: "fetch" | "python" | "axios"): string {
  if (!curlRaw.trim().toLowerCase().includes("curl")) {
    throw new Error("Please paste a command starting with curl.");
  }
  const urlMatch = curlRaw.match(/https?:\/\/[^\s'"]+/i);
  const url = urlMatch?.[0] ?? "https://api.example.com/data";
  const methodMatch = curlRaw.match(/(?:-X|--request)\s+([A-Z]+)/i);
  const dataMatch = curlRaw.match(/(?:-d|--data(?:-raw)?)\s+['"]([^'"]+)['"]/i);
  const method = methodMatch?.[1]?.toUpperCase() ?? (dataMatch ? "POST" : "GET");
  const body = dataMatch?.[1];

  if (target === "python") {
    return `import requests\n\nresp = requests.${method.toLowerCase()}(\n    "${url}",${body ? `\n    data=${JSON.stringify(body)},` : ""}\n    timeout=10,\n)\nprint(resp.status_code, resp.text)`;
  }
  return buildRequestSnippet(target, { method, url, body });
}

// ---- Regex, SemVer, Cron, Chmod, Git ----

export function regexUtility(
  pattern: string,
  text: string,
  mode: "escape" | "extract" | "split",
  flags = "g"
): string {
  if (mode === "escape") {
    if (!text) throw new Error("Enter text to escape for regular expressions.");
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  if (!pattern) throw new Error("Enter a regular expression pattern.");
  if (!text) throw new Error("Enter input text first.");
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
  } catch (err) {
    throw new Error(`Invalid regex: ${err instanceof Error ? err.message : "syntax error"}`);
  }
  if (mode === "split") {
    return text.split(re).join("\n");
  }
  const matches = text.match(re) ?? [];
  return matches.length ? matches.join("\n") : "No matches found.";
}

export interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string;
  normalized: string;
}

export function parseSemverVersion(raw: string): ParsedSemver {
  const m = raw
    .trim()
    .replace(/^v/i, "")
    .match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/);
  if (!m) throw new Error("Enter a Semantic Version like 1.4.2 or 2.0.0-beta.1.");
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    prerelease: m[4] ?? "",
    normalized: `${m[1]}.${m[2]}.${m[3]}${m[4] ? `-${m[4]}` : ""}`,
  };
}

export function compareSemverAndSatisfies(
  versionRaw: string,
  rangeRaw: string
): {
  parsed: ParsedSemver;
  satisfies: boolean;
  bumpedPatch: string;
  bumpedMinor: string;
  bumpedMajor: string;
} {
  const parsed = parseSemverVersion(versionRaw);
  const range = rangeRaw.trim();
  let satisfies = true;
  if (range) {
    const cleanTarget = range.replace(/^[~^>=<\s]+/, "");
    const t = parseSemverVersion(cleanTarget);
    const cmp =
      parsed.major !== t.major
        ? parsed.major - t.major
        : parsed.minor !== t.minor
          ? parsed.minor - t.minor
          : parsed.patch - t.patch;
    if (range.startsWith("^")) {
      satisfies =
        t.major === 0
          ? parsed.major === 0 && parsed.minor === t.minor && cmp >= 0
          : parsed.major === t.major && cmp >= 0;
    } else if (range.startsWith("~")) {
      satisfies = parsed.major === t.major && parsed.minor === t.minor && cmp >= 0;
    } else if (range.startsWith(">=")) {
      satisfies = cmp >= 0;
    } else {
      satisfies = cmp === 0;
    }
  }
  return {
    parsed,
    satisfies,
    bumpedPatch: `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`,
    bumpedMinor: `${parsed.major}.${parsed.minor + 1}.0`,
    bumpedMajor: `${parsed.major + 1}.0.0`,
  };
}

function matchCronField(expr: string, value: number, min: number, max: number): boolean {
  if (expr === "*") return true;
  for (const part of expr.split(",")) {
    const [base, stepStr] = part.split("/");
    const step = stepStr ? Number(stepStr) : 1;
    if (!Number.isInteger(step) || step <= 0) return false;
    let lo = min;
    let hi = max;
    if (base !== "*") {
      if (base.includes("-")) {
        const [a, b] = base.split("-").map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b)) return false;
        lo = a;
        hi = b;
      } else {
        const exact = Number(base);
        if (!Number.isInteger(exact)) return false;
        lo = exact;
        hi = stepStr ? max : exact;
      }
    }
    if (value >= lo && value <= hi && (value - lo) % step === 0) return true;
  }
  return false;
}

export function explainCronAndNextRuns(
  expr: string,
  fromDate = new Date()
): {
  summary: string;
  nextRuns: string[];
} {
  const fields = expr.trim().split(/\s+/);
  if (fields.length !== 5) {
    throw new Error("Enter a standard 5-part cron expression (minute hour day month weekday).");
  }
  const [minF, hourF, domF, monF, dowF] = fields;
  const summary = `Minute: ${minF} | Hour: ${hourF} | Day: ${domF} | Month: ${monF} | Weekday: ${dowF}`;
  const runs: string[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  for (let i = 0; i < 60 * 24 * 35 && runs.length < 5; i += 1) {
    if (
      matchCronField(minF, cursor.getMinutes(), 0, 59) &&
      matchCronField(hourF, cursor.getHours(), 0, 23) &&
      matchCronField(domF, cursor.getDate(), 1, 31) &&
      matchCronField(monF, cursor.getMonth() + 1, 1, 12) &&
      matchCronField(dowF, cursor.getDay(), 0, 6)
    ) {
      runs.push(cursor.toISOString().replace("T", " ").slice(0, 16));
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return { summary, nextRuns: runs };
}

export function calculateChmod(modeRaw: string): {
  octal: string;
  symbolic: string;
  command: string;
} {
  const clean = modeRaw.trim();
  if (/^[0-7]{3}$/.test(clean)) {
    const triads = Array.from(clean).map((d) => {
      const n = Number(d);
      return `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
    });
    return { octal: clean, symbolic: triads.join(""), command: `chmod ${clean} <file>` };
  }
  if (/^[rwx-]{9}$/.test(clean)) {
    const digits = [0, 3, 6].map((off) => {
      let v = 0;
      if (clean[off] === "r") v += 4;
      if (clean[off + 1] === "w") v += 2;
      if (clean[off + 2] === "x") v += 1;
      return String(v);
    });
    const octal = digits.join("");
    return { octal, symbolic: clean, command: `chmod ${octal} <file>` };
  }
  throw new Error("Enter a 3-digit octal mode like 755 or 9-char string like rwxr-xr-x.");
}

// ---- IPv4 / CIDR / IPv6 & CSS Math ----

export function ipv4ToInt(ip: string): number {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) throw new Error("Enter a valid IPv4 address (e.g. 192.168.1.10).");
  let acc = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) throw new Error("IPv4 segments must be numbers 0-255.");
    const n = Number(p);
    if (n < 0 || n > 255) throw new Error("Each IPv4 octet must be between 0 and 255.");
    acc = (acc * 256 + n) >>> 0;
  }
  return acc;
}

export function intToIpv4(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join(".");
}

export function calculateSubnet(cidr: string): string {
  const [ipPart, prefixStr] = cidr.trim().split("/");
  const prefix = Number(prefixStr);
  if (!ipPart || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new Error("Enter CIDR notation such as 192.168.1.0/24.");
  }
  const ip = ipv4ToInt(ipPart);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalHosts = 2 ** (32 - prefix);
  const usable = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
  const firstUsable = prefix >= 31 ? network : network + 1;
  const lastUsable = prefix >= 31 ? broadcast : broadcast - 1;
  return [
    `Network: ${intToIpv4(network)}/${prefix}`,
    `Subnet mask: ${intToIpv4(mask)}`,
    `Broadcast: ${intToIpv4(broadcast)}`,
    `Usable range: ${intToIpv4(firstUsable)} - ${intToIpv4(lastUsable)}`,
    `Usable hosts: ${usable}`,
  ].join("\n");
}

export function splitCidrSubnets(cidr: string, newPrefix: number): string {
  const [ipPart, prefixStr] = cidr.trim().split("/");
  const oldPrefix = Number(prefixStr);
  if (!ipPart || !Number.isInteger(oldPrefix) || newPrefix <= oldPrefix || newPrefix > 32) {
    throw new Error("New prefix must be larger than the source prefix (e.g. /24 -> /26).");
  }
  const count = 2 ** (newPrefix - oldPrefix);
  if (count > 256) throw new Error("Subnets limit is 256 blocks per split.");
  const mask = oldPrefix === 0 ? 0 : (0xffffffff << (32 - oldPrefix)) >>> 0;
  const base = (ipv4ToInt(ipPart) & mask) >>> 0;
  const step = 2 ** (32 - newPrefix);
  return Array.from(
    { length: count },
    (_, i) => `${intToIpv4((base + i * step) >>> 0)}/${newPrefix}`
  ).join("\n");
}

export function ipRangeToCidrList(startIp: string, endIp: string): string {
  let start = ipv4ToInt(startIp);
  const end = ipv4ToInt(endIp);
  if (end < start) throw new Error("End IP must be greater than or equal to start IP.");
  const out: string[] = [];
  while (start <= end) {
    let maxSize = 32;
    while (maxSize > 0) {
      const shift = 32 - (maxSize - 1);
      const mask = shift >= 32 ? 0 : (0xffffffff << shift) >>> 0;
      if ((start & mask) >>> 0 !== start >>> 0) break;
      maxSize -= 1;
    }
    const maxDiff = 32 - Math.floor(Math.log2(end - start + 1));
    const prefix = Math.max(maxSize, maxDiff);
    out.push(`${intToIpv4(start)}/${prefix}`);
    start += 2 ** (32 - prefix);
  }
  return out.join("\n");
}

export function expandIpv6Address(ipRaw: string): { expanded: string; binaryPrefix: string } {
  const ip = ipRaw.trim().toLowerCase();
  if (!ip.includes(":")) throw new Error("Enter a valid IPv6 address (e.g. 2001:db8::1).");
  const sides = ip.split("::");
  if (sides.length > 2) throw new Error("An IPv6 address can contain at most one :: shorthand.");
  const left = sides[0] ? sides[0].split(":") : [];
  const right = sides[1] ? sides[1].split(":") : [];
  const missing = sides.length === 2 ? 8 - (left.length + right.length) : 0;
  if (missing < 0 || (sides.length === 1 && left.length !== 8)) {
    throw new Error("IPv6 address must expand to exactly 8 groups.");
  }
  const groups = [...left, ...Array.from({ length: missing }, () => "0"), ...right].map((g) => {
    if (!/^[0-9a-f]{1,4}$/.test(g)) throw new Error(`Invalid IPv6 group "${g}".`);
    return g.padStart(4, "0");
  });
  return {
    expanded: groups.join(":"),
    binaryPrefix: groups[0]
      .split("")
      .map((h) => parseInt(h, 16).toString(2).padStart(4, "0"))
      .join(""),
  };
}

// ---- Card SVG Renderers, Gitignore Presets & Safe Expression Runner ----

export function buildCodeCardSvg(code: string, title = "snippet.ts"): string {
  const safeTitle = title.replace(/[<>&]/g, "");
  const lines = code.split(/\r?\n/).slice(0, 28);
  const w = 720;
  const h = Math.max(200, 96 + lines.length * 22);
  const textEls = lines
    .map((line, i) => {
      const escaped = line
        .slice(0, 82)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
      return `<text x="28" y="${88 + i * 22}" font-family="monospace" font-size="14" fill="#F2F1ED">${escaped}</text>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" rx="16" fill="#1F1F1D"/><circle cx="28" cy="28" r="6" fill="#E05A47"/><circle cx="48" cy="28" r="6" fill="#E5A93B"/><circle cx="68" cy="28" r="6" fill="#4BA865"/><text x="92" y="33" font-family="Inter, sans-serif" font-size="13" fill="#A5A39B">${safeTitle}</text>${textEls}</svg>`;
}

export function buildOgImageSvg(title: string, subtitle: string, accentHex = "#2F5BEA"): string {
  const color = parseColorString(accentHex).hex;
  const esc = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#151514"/><rect x="64" y="64" width="1072" height="502" rx="32" fill="#1F1F1D" stroke="#34332F" stroke-width="2"/><rect x="112" y="130" width="84" height="10" rx="5" fill="${color}"/><text x="112" y="260" font-family="Inter, sans-serif" font-size="60" font-weight="700" fill="#F2F1ED">${esc(title.slice(0, 38))}</text><text x="112" y="340" font-family="Inter, sans-serif" font-size="30" fill="#A5A39B">${esc(subtitle.slice(0, 74))}</text></svg>`;
}

/**
 * Evaluates simple math/array/JSON JS expressions safely without `eval()` or `Function()`
 * so strict offline Tauri CSP (`no unsafe-eval`) never blocks execution.
 */
export function evaluateSafeJsSnippet(code: string): string {
  if (!code.trim()) throw new Error("Enter an expression or JSON/Math statement to evaluate.");
  const env: Record<string, unknown> = {};
  const logs: string[] = [];

  const evalExpr = (exprRaw: string): unknown => {
    const expr = exprRaw.trim();
    if (!expr) return undefined;
    if (
      (expr.startsWith('"') && expr.endsWith('"')) ||
      (expr.startsWith("'") && expr.endsWith("'"))
    ) {
      return expr.slice(1, -1);
    }
    if (/^-?\d+(?:\.\d+)?$/.test(expr)) return Number(expr);
    if (expr === "true") return true;
    if (expr === "false") return false;
    if (expr === "null") return null;
    if (expr in env) return env[expr];
    if (expr.startsWith("[") || expr.startsWith("{")) {
      return JSON.parse(expr);
    }
    const mathCall = expr.match(/^Math\.([a-zA-Z]+)\((.+)\)$/);
    if (mathCall) {
      const fnName = mathCall[1] as keyof Math;
      const args = mathCall[2].split(",").map((a) => Number(evalExpr(a)));
      const fn = Math[fnName];
      if (typeof fn === "function") return (fn as (...xs: number[]) => number)(...args);
    }
    const arith = expr.match(/^(.+?)\s*([+\-*/%])\s*(.+)$/);
    if (arith) {
      const l = evalExpr(arith[1]);
      const r = evalExpr(arith[3]);
      if (arith[2] === "+" && (typeof l === "string" || typeof r === "string"))
        return String(l) + String(r);
      const ln = Number(l);
      const rn = Number(r);
      if (Number.isFinite(ln) && Number.isFinite(rn)) {
        if (arith[2] === "+") return ln + rn;
        if (arith[2] === "-") return ln - rn;
        if (arith[2] === "*") return ln * rn;
        if (arith[2] === "/") return rn === 0 ? NaN : ln / rn;
        return ln % rn;
      }
    }
    throw new Error(`Unsupported syntax in safe sandbox: "${expr}"`);
  };

  for (const rawLine of code.split(/[;\n]+/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//")) continue;
    const assign = line.match(/^(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(.+)$/);
    if (assign) {
      env[assign[1]] = evalExpr(assign[2]);
      continue;
    }
    const logMatch = line.match(/^console\.log\((.+)\)$/);
    if (logMatch) {
      const val = evalExpr(logMatch[1]);
      logs.push(typeof val === "object" ? JSON.stringify(val) : String(val));
      continue;
    }
    const val = evalExpr(line);
    if (val !== undefined)
      logs.push(typeof val === "object" ? JSON.stringify(val, null, 2) : String(val));
  }

  return logs.join("\n") || "Executed cleanly (no output logged).";
}

export const GITIGNORE_TEMPLATES: Record<string, string> = {
  node: "node_modules/\ndist/\n.env\n.env.local\nnpm-debug.log*\npnpm-debug.log*",
  rust: "target/\n**/*.rs.bk\nCargo.lock\n.DS_Store",
  python: "__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.pytest_cache/\ndist/",
  macos: ".DS_Store\n.AppleDouble\n.LSOverride\n._*",
};
