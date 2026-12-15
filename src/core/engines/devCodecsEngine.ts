import { bytesToBase64 } from "./codecs";

function splitTokens(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-./\\]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function convertExtraIdentifierCase(
  input: string,
  target: "pascal" | "constant" | "dot" | "path" | "slug"
): string {
  if (!input.trim()) throw new Error("Please enter some text first.");
  const words = splitTokens(input).map((w) => w.toLowerCase());
  switch (target) {
    case "pascal":
      return words.map((w) => w[0].toUpperCase() + w.slice(1)).join("");
    case "constant":
      return words.map((w) => w.toUpperCase()).join("_");
    case "dot":
      return words.join(".");
    case "path":
      return words.join("/");
    case "slug":
      return words
        .join("-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
  }
}

// ---- ASCII, Unicode, Code Points & Hex ----

export function textToAsciiCodes(
  input: string,
  format: "decimal" | "hex" | "binary" = "decimal"
): string {
  if (!input.length) throw new Error("Please enter text or ASCII codes first.");
  const bytes = new TextEncoder().encode(input);
  return Array.from(bytes)
    .map((b) =>
      format === "hex"
        ? b.toString(16).padStart(2, "0").toUpperCase()
        : format === "binary"
          ? b.toString(2).padStart(8, "0")
          : String(b)
    )
    .join(" ");
}

export function asciiCodesToText(input: string, radix: 10 | 16 | 2 = 10): string {
  const parts = input
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (parts.length === 0) throw new Error("Please enter space-separated ASCII numbers.");
  const bytes = parts.map((p) => {
    const clean = radix === 16 ? p.replace(/^0x/i, "") : p;
    const n = parseInt(clean, radix);
    if (!Number.isFinite(n) || n < 0 || n > 255) {
      throw new Error(`Value "${p}" is outside the byte range 0-255.`);
    }
    return n;
  });
  return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(bytes));
}

export function inspectUnicodePoints(input: string): string {
  if (!input) throw new Error("Please enter characters or Unicode escapes to inspect.");
  const rows: string[] = [];
  for (const ch of Array.from(input)) {
    const cp = ch.codePointAt(0) ?? 0;
    const utf8 = Array.from(new TextEncoder().encode(ch))
      .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
      .join(" ");
    rows.push(
      `${ch === "\n" ? "\\n" : ch} | U+${cp.toString(16).toUpperCase().padStart(4, "0")} | dec ${cp} | UTF-8 [${utf8}]`
    );
  }
  return rows.join("\n");
}

export function escapeUnicodeText(input: string, mode: "encode" | "decode"): string {
  if (!input) throw new Error("Please enter text or \\uXXXX escapes first.");
  if (mode === "encode") {
    return Array.from(input)
      .map((ch) => {
        const cp = ch.codePointAt(0) ?? 0;
        return cp > 0xffff
          ? `\\u{${cp.toString(16).toUpperCase()}}`
          : `\\u${cp.toString(16).padStart(4, "0")}`;
      })
      .join("");
  }
  return input
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export function encodeHexText(input: string, spaced = true): string {
  if (!input.length) throw new Error("Please enter text to hex-encode.");
  const bytes = new TextEncoder().encode(input);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(spaced ? " " : "");
}

export function decodeHexText(hexRaw: string): string {
  const cleaned = hexRaw.replace(/0x/gi, "").replace(/[^0-9a-fA-F]/g, "");
  if (!cleaned || cleaned.length % 2 !== 0) {
    throw new Error("Hex string must contain pairs of 0-9 / A-F characters.");
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

export function formatHexDump(bytes: Uint8Array): string {
  if (bytes.byteLength === 0)
    throw new Error("Please choose a file or enter text to inspect in hex.");
  const limit = Math.min(bytes.byteLength, 1024);
  const lines: string[] = [];
  for (let offset = 0; offset < limit; offset += 16) {
    const slice = bytes.subarray(offset, Math.min(limit, offset + 16));
    const hex = Array.from(slice)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(" ")
      .padEnd(47, " ");
    const ascii = Array.from(slice)
      .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : "."))
      .join("");
    lines.push(`${offset.toString(16).padStart(8, "0")}:  ${hex}  |${ascii}|`);
  }
  if (bytes.byteLength > limit) {
    lines.push(`... (${bytes.byteLength - limit} more bytes truncated for calm preview)`);
  }
  return lines.join("\n");
}

// ---- Base32, Number Bases, Morse, ROT13, HTML Entities ----

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function encodeBase32Text(input: string): string {
  if (!input.length) throw new Error("Please enter text to encode in Base32.");
  const bytes = new TextEncoder().encode(input);
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  while (out.length % 8 !== 0) out += "=";
  return out;
}

export function decodeBase32Text(encoded: string): string {
  const clean = encoded.trim().toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
  if (!clean) throw new Error("Please enter Base32 text to decode.");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error(`Invalid Base32 character "${ch}".`);
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(out));
}

export function convertNumberBase(raw: string, fromBase: number, toBase: number): string {
  const cleaned = raw.trim().replace(/^0[bxo]/i, "");
  if (!cleaned) throw new Error("Please enter a number first.");
  if (fromBase < 2 || fromBase > 36 || toBase < 2 || toBase > 36) {
    throw new Error("Base must be between 2 and 36.");
  }
  const negative = cleaned.startsWith("-");
  const digits = negative ? cleaned.slice(1) : cleaned;
  let acc = 0n;
  const radix = BigInt(fromBase);
  for (const ch of digits.toLowerCase()) {
    const val = parseInt(ch, fromBase);
    if (Number.isNaN(val)) throw new Error(`"${ch}" is not a valid base-${fromBase} digit.`);
    acc = acc * radix + BigInt(val);
  }
  const result = acc.toString(toBase).toUpperCase();
  return negative ? `-${result}` : result;
}

const MORSE_MAP: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
};
const MORSE_REV: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k])
);

export function convertMorseCode(input: string, direction: "encode" | "decode"): string {
  if (!input.trim()) throw new Error("Please enter text or Morse signals.");
  if (direction === "encode") {
    return input
      .toUpperCase()
      .split("")
      .map((ch) => (ch === " " ? "/" : (MORSE_MAP[ch] ?? "")))
      .filter(Boolean)
      .join(" ");
  }
  return input
    .trim()
    .split(/\s+/)
    .map((tok) => (tok === "/" ? " " : (MORSE_REV[tok] ?? "?")))
    .join("");
}

export function applyRot13(input: string, shift = 13): string {
  if (!input) throw new Error("Please enter text first.");
  const s = ((shift % 26) + 26) % 26;
  return input.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

export function convertHtmlEntities(input: string, direction: "encode" | "decode"): string {
  if (!input) throw new Error("Please enter HTML or text first.");
  if (direction === "encode") {
    return input
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }
  return input
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&nbsp;", " ")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replaceAll("&amp;", "&");
}

// ---- Generators, Crypto Tokens, TOTP (RFC 6238), JWT Signing & Key Pairs ----

const NANO_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-";

export function generateNanoIds(count = 5, length = 21): string[] {
  const n = Math.max(1, Math.min(100, Math.round(count)));
  const len = Math.max(4, Math.min(128, Math.round(length)));
  return Array.from({ length: n }, () => {
    const buf = new Uint8Array(len);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => NANO_ALPHABET[b & 63]).join("");
  });
}

export function generateRandomStrings(
  length = 24,
  count = 5,
  alphabet: "alphanumeric" | "hex" | "base64" = "alphanumeric"
): string[] {
  const n = Math.max(1, Math.min(100, Math.round(count)));
  const len = Math.max(4, Math.min(256, Math.round(length)));
  if (alphabet === "hex") {
    return Array.from({ length: n }, () => {
      const b = new Uint8Array(Math.ceil(len / 2));
      crypto.getRandomValues(b);
      return Array.from(b, (v) => v.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, len);
    });
  }
  const pool =
    alphabet === "base64"
      ? "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
      : "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: n }, () => {
    const buf = new Uint8Array(len);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => pool[b % pool.length]).join("");
  });
}

function base32ToRawBytes(secret: string): Uint8Array {
  const clean = secret
    .trim()
    .toUpperCase()
    .replace(/[^A-Z2-7]/g, "");
  if (!clean) throw new Error("Please enter a valid Base32 TOTP secret (letters A-Z, 2-7).");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

function strictBuf(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * Computes an offline RFC 6238 TOTP one-time code using HMAC-SHA1.
 */
export async function generateTotpCode(
  secretBase32: string,
  timestampMs = Date.now(),
  stepSeconds = 30,
  digits = 6
): Promise<{ code: string; secondsRemaining: number }> {
  const keyBytes = base32ToRawBytes(secretBase32);
  const counter = Math.floor(timestampMs / 1000 / stepSeconds);
  const counterBuf = new ArrayBuffer(8);
  const view = new DataView(counterBuf);
  view.setUint32(0, Math.floor(counter / 2 ** 32), false);
  view.setUint32(4, counter >>> 0, false);

  const key = await crypto.subtle.importKey(
    "raw",
    strictBuf(keyBytes),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBuf));
  const offset = sig[sig.length - 1] & 0x0f;
  const binCode =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  const mod = 10 ** Math.max(6, Math.min(8, digits));
  const code = String(binCode % mod).padStart(digits, "0");
  const elapsedInStep = Math.floor(timestampMs / 1000) % stepSeconds;
  return { code, secondsRemaining: stepSeconds - elapsedInStep };
}

export async function signJwtHs256(
  payloadJson: string,
  secret: string,
  alg: "HS256" | "HS384" | "HS512" = "HS256"
): Promise<string> {
  if (!secret) throw new Error("Please enter a signing secret.");
  let payloadObj: unknown;
  try {
    payloadObj = JSON.parse(payloadJson);
  } catch {
    throw new Error("Payload must be valid JSON.");
  }
  const header = bytesToBase64(new TextEncoder().encode(JSON.stringify({ alg, typ: "JWT" })), true);
  const payload = bytesToBase64(new TextEncoder().encode(JSON.stringify(payloadObj)), true);
  const data = new TextEncoder().encode(`${header}.${payload}`);
  const hashName = alg === "HS512" ? "SHA-512" : alg === "HS384" ? "SHA-384" : "SHA-256";
  const key = await crypto.subtle.importKey(
    "raw",
    strictBuf(new TextEncoder().encode(secret)),
    { name: "HMAC", hash: hashName },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, strictBuf(data)));
  return `${header}.${payload}.${bytesToBase64(sig, true)}`;
}

function toPem(derBytes: Uint8Array, label: "PUBLIC KEY" | "PRIVATE KEY"): string {
  const b64 = bytesToBase64(derBytes, false);
  const wrapped = b64.match(/.{1,64}/g)?.join("\n") ?? b64;
  return `-----BEGIN ${label}-----\n${wrapped}\n-----END ${label}-----`;
}

function b64UrlToBytes(b64u: string): Uint8Array {
  const std = b64u.replaceAll("-", "+").replaceAll("_", "/");
  const padded = std.padEnd(Math.ceil(std.length / 4) * 4, "=");
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function writeSshString(chunk: Uint8Array): Uint8Array {
  const out = new Uint8Array(4 + chunk.length);
  new DataView(out.buffer).setUint32(0, chunk.length, false);
  out.set(chunk, 4);
  return out;
}

function writeSshMpint(raw: Uint8Array): Uint8Array {
  let i = 0;
  while (i < raw.length - 1 && raw[i] === 0) i += 1;
  const trimmed = raw.subarray(i);
  if (trimmed.length > 0 && (trimmed[0] & 0x80) !== 0) {
    const padded = new Uint8Array(trimmed.length + 1);
    padded[0] = 0;
    padded.set(trimmed, 1);
    return writeSshString(padded);
  }
  return writeSshString(trimmed);
}

/**
 * Generates local asymmetric PEM keypairs (ECDSA P-256, RSA-2048/4096) and OpenSSH public key strings.
 */
export async function generateAsymmetricKeyPair(
  kind: "ecdsa-p256" | "rsa-2048" | "ssh-rsa-2048"
): Promise<{ publicKey: string; privateKey: string }> {
  if (kind === "ecdsa-p256") {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
      "sign",
      "verify",
    ]);
    const spki = new Uint8Array(await crypto.subtle.exportKey("spki", kp.publicKey));
    const pkcs8 = new Uint8Array(await crypto.subtle.exportKey("pkcs8", kp.privateKey));
    return {
      publicKey: toPem(spki, "PUBLIC KEY"),
      privateKey: toPem(pkcs8, "PRIVATE KEY"),
    };
  }

  const kp = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"]
  );
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey("pkcs8", kp.privateKey));
  if (kind === "rsa-2048") {
    const spki = new Uint8Array(await crypto.subtle.exportKey("spki", kp.publicKey));
    return { publicKey: toPem(spki, "PUBLIC KEY"), privateKey: toPem(pkcs8, "PRIVATE KEY") };
  }

  const jwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  const keyType = writeSshString(new TextEncoder().encode("ssh-rsa"));
  const exp = writeSshMpint(b64UrlToBytes(jwk.e ?? "AQAB"));
  const mod = writeSshMpint(b64UrlToBytes(jwk.n ?? ""));
  const wire = new Uint8Array(keyType.length + exp.length + mod.length);
  wire.set(keyType, 0);
  wire.set(exp, keyType.length);
  wire.set(mod, keyType.length + exp.length);
  return {
    publicKey: `ssh-rsa ${bytesToBase64(wire, false)} benchshelf@local`,
    privateKey: toPem(pkcs8, "PRIVATE KEY"),
  };
}
