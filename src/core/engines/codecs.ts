/**
 * UTF-8 safe Base64 encoding/decoding, URL encoding/decoding, and local JWT payload inspection.
 */

export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  const standard = btoa(binary);
  if (!urlSafe) return standard;
  return standard.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function base64ToBytes(encoded: string): Uint8Array {
  const cleaned = encoded.trim().replace(/\s+/g, "").replaceAll("-", "+").replaceAll("_", "/");
  if (!cleaned) {
    throw new Error("Please enter a Base64 string to decode.");
  }
  const padded = cleaned.padEnd(Math.ceil(cleaned.length / 4) * 4, "=");
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error("That does not look like valid Base64 text.");
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64Text(input: string, urlSafe = false): string {
  if (input.length === 0) {
    throw new Error("Please enter text to encode.");
  }
  const bytes = new TextEncoder().encode(input);
  return bytesToBase64(bytes, urlSafe);
}

export function decodeBase64Text(encoded: string): string {
  const bytes = base64ToBytes(encoded);
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

export function encodeUrlText(input: string, mode: "component" | "full" = "component"): string {
  if (!input.length) {
    throw new Error("Please enter text or a URL first.");
  }
  return mode === "full" ? encodeURI(input) : encodeURIComponent(input);
}

export function decodeUrlText(input: string, mode: "component" | "full" = "component"): string {
  if (!input.length) {
    throw new Error("Please enter an encoded URL or text first.");
  }
  try {
    return mode === "full" ? decodeURI(input) : decodeURIComponent(input);
  } catch {
    throw new Error("That text has an incomplete or invalid % escape sequence.");
  }
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  issuedAt?: string;
  expiresAt?: string;
  isExpired?: boolean;
}

export function decodeJwtToken(token: string): DecodedJwt {
  const clean = token.trim().replace(/^Bearer\s+/i, "");
  if (!clean) {
    throw new Error("Please paste a JWT token first.");
  }
  const parts = clean.split(".");
  if (parts.length !== 3) {
    throw new Error("A JWT must have 3 dot-separated parts (header.payload.signature).");
  }

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(decodeBase64Text(parts[0])) as Record<string, unknown>;
    payload = JSON.parse(decodeBase64Text(parts[1])) as Record<string, unknown>;
  } catch {
    throw new Error("Could not decode the JWT header or payload as JSON.");
  }

  const formatEpoch = (val: unknown) => {
    if (typeof val !== "number" || !Number.isFinite(val)) return undefined;
    return new Date(val * 1000).toISOString();
  };

  const expNum = typeof payload.exp === "number" ? payload.exp : undefined;
  return {
    header,
    payload,
    signature: parts[2],
    issuedAt: formatEpoch(payload.iat),
    expiresAt: formatEpoch(payload.exp),
    isExpired: expNum !== undefined ? expNum * 1000 < Date.now() : undefined,
  };
}
