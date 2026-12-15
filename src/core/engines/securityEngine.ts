import { isTauri } from "../runtime/env";
import type { ToolboxFile } from "../runtime/fileTypes";
import { readToolboxFileBytes } from "../runtime/fileTypes";

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const NUMBERS = "23456789";
const SYMBOLS = "!@#$%^&*-_=+?";

/**
 * Generates a cryptographically random password using `crypto.getRandomValues`
 * with unbiased rejection sampling and at least one character from each enabled class.
 */
export function generateSecurePassword(options: PasswordOptions): string {
  const length = Math.max(4, Math.min(128, Math.round(options.length)));
  const pools: string[] = [];
  if (options.uppercase) pools.push(UPPER);
  if (options.lowercase) pools.push(LOWER);
  if (options.numbers) pools.push(NUMBERS);
  if (options.symbols) pools.push(SYMBOLS);

  if (pools.length === 0) {
    throw new Error("Please turn on at least one character type.");
  }

  const allChars = pools.join("");
  const randomIndex = (max: number): number => {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    while (true) {
      crypto.getRandomValues(buf);
      if (buf[0] < limit) return buf[0] % max;
    }
  };

  const chars: string[] = [];
  for (const pool of pools) {
    if (chars.length < length) {
      chars.push(pool[randomIndex(pool.length)]);
    }
  }
  while (chars.length < length) {
    chars.push(allChars[randomIndex(allChars.length)]);
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function estimatePasswordStrength(password: string): {
  label: "Weak" | "Fair" | "Strong" | "Very strong";
  entropyBits: number;
} {
  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;
  const entropyBits = Math.round(password.length * Math.log2(Math.max(charsetSize, 1)));
  if (entropyBits < 40) return { label: "Weak", entropyBits };
  if (entropyBits < 60) return { label: "Fair", entropyBits };
  if (entropyBits < 85) return { label: "Strong", entropyBits };
  return { label: "Very strong", entropyBits };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function sha256Bytes(bytes: Uint8Array): Promise<string> {
  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<string>("sha256_bytes", { bytes: Array.from(bytes) });
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer);
  return bytesToHex(new Uint8Array(digest));
}

export async function sha256Text(text: string): Promise<string> {
  return sha256Bytes(new TextEncoder().encode(text));
}

export async function sha256ToolboxFile(file: ToolboxFile): Promise<string> {
  if (file.nativePath && isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<string>("sha256_file", { path: file.nativePath });
  }
  const bytes = await readToolboxFileBytes(file);
  return sha256Bytes(bytes);
}

export interface ExifStripResult {
  bytes: Uint8Array;
  hadMetadata: boolean;
  summary: string;
}

/**
 * Inspects JPEG APP1 / PNG eXIf / WebP EXIF markers quickly to report whether metadata existed.
 */
export function detectMetadataPresence(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  // JPEG: look for APP1 (0xFF 0xE1) or APP13 (0xFF 0xED) marker before Start of Scan (0xFF 0xDA)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let i = 2;
    while (i + 3 < bytes.length) {
      if (bytes[i] !== 0xff) break;
      const marker = bytes[i + 1];
      if (marker === 0xda || marker === 0xd9) break;
      if (marker === 0xe1 || marker === 0xed) return true;
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      const len = (bytes[i + 2] << 8) | bytes[i + 3];
      if (len < 2) break;
      i += 2 + len;
    }
    return false;
  }
  // PNG: look for eXIf or tEXt/iTXt/zTXt chunks
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    const text = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
    return /eXIf|tEXt|iTXt|zTXt/.test(text);
  }
  // WebP: look for EXIF or XMP chunk
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    const text = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
    return /EXIF|XMP /.test(text);
  }
  return false;
}

export async function stripImageExif(
  bytes: Uint8Array,
  filename: string
): Promise<ExifStripResult> {
  if (bytes.byteLength === 0) {
    throw new Error("That file is empty.");
  }
  const hadMetadata = detectMetadataPresence(bytes);

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const ext = filename.split(".").pop()?.toLowerCase();
    const cleaned = await invoke<number[]>("strip_exif", {
      bytes: Array.from(bytes),
      format: ext,
    });
    return {
      bytes: new Uint8Array(cleaned),
      hadMetadata,
      summary: hadMetadata
        ? "Location, camera, and hidden EXIF tags removed"
        : "Re-saved clean without hidden metadata",
    };
  }

  // Browser fallback re-encodes via Canvas, which strips all EXIF/IPTC/XMP chunks
  if (typeof document !== "undefined") {
    const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
    const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy.buffer]);
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("That file does not look like a supported photo."));
        el.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available.");
      ctx.drawImage(img, 0, 0);
      const outBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Could not encode cleaned image."))),
          mime,
          0.92
        );
      });
      const outBytes = new Uint8Array(await outBlob.arrayBuffer());
      return {
        bytes: outBytes,
        hadMetadata,
        summary: hadMetadata
          ? "Location, camera, and hidden EXIF tags removed"
          : "Re-saved clean without hidden metadata",
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  throw new Error("Image metadata removal requires the desktop app or a browser canvas.");
}

const ENCRYPTED_TEXT_PREFIX = "BSF1";
const ENCRYPTED_MAGIC = new Uint8Array([0x42, 0x53, 0x46, 0x31]); // "BSF1"
const PBKDF2_ITERATIONS = 310_000;

function toStrictBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * Raw AES-256-GCM encryption/decryption primitive (also directly testable against NIST CAVP vectors).
 */
export async function rawAes256GcmEncrypt(
  keyBytes: Uint8Array,
  ivBytes: Uint8Array,
  plaintext: Uint8Array,
  aad?: Uint8Array
): Promise<Uint8Array> {
  if (keyBytes.length !== 32) {
    throw new Error("AES-256-GCM requires a 32-byte key.");
  }
  const key = await crypto.subtle.importKey("raw", toStrictBuffer(keyBytes), "AES-GCM", false, [
    "encrypt",
  ]);
  const params: AesGcmParams = {
    name: "AES-GCM",
    iv: toStrictBuffer(ivBytes),
    tagLength: 128,
    ...(aad ? { additionalData: toStrictBuffer(aad) } : {}),
  };
  const ct = await crypto.subtle.encrypt(params, key, toStrictBuffer(plaintext));
  return new Uint8Array(ct);
}

export async function rawAes256GcmDecrypt(
  keyBytes: Uint8Array,
  ivBytes: Uint8Array,
  ciphertextWithTag: Uint8Array,
  aad?: Uint8Array
): Promise<Uint8Array> {
  if (keyBytes.length !== 32) {
    throw new Error("AES-256-GCM requires a 32-byte key.");
  }
  const key = await crypto.subtle.importKey("raw", toStrictBuffer(keyBytes), "AES-GCM", false, [
    "decrypt",
  ]);
  const params: AesGcmParams = {
    name: "AES-GCM",
    iv: toStrictBuffer(ivBytes),
    tagLength: 128,
    ...(aad ? { additionalData: toStrictBuffer(aad) } : {}),
  };
  const pt = await crypto.subtle.decrypt(params, key, toStrictBuffer(ciphertextWithTag));
  return new Uint8Array(pt);
}

async function deriveAesKeyFromPassword(
  password: string,
  salt: Uint8Array,
  iterations = PBKDF2_ITERATIONS
): Promise<Uint8Array> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    toStrictBuffer(new TextEncoder().encode(password)),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toStrictBuffer(salt),
      iterations,
    },
    baseKey,
    256
  );
  return new Uint8Array(bits);
}

function bytesToUrlSafeB64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function urlSafeB64ToBytes(raw: string): Uint8Array {
  const std = raw.replaceAll("-", "+").replaceAll("_", "/");
  const padded = std.padEnd(Math.ceil(std.length / 4) * 4, "=");
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Encrypts binary bytes with PBKDF2-SHA256 (310k rounds) + AES-256-GCM authenticated encryption.
 * Stored format: `BSF1` (4B) || iterations uint32BE (4B) || salt (16B) || iv (12B) || ciphertext+tag.
 */
export async function encryptBytesAesGcm(
  plaintext: Uint8Array,
  password: string,
  iterations = PBKDF2_ITERATIONS
): Promise<Uint8Array> {
  if (!password) {
    throw new Error("Please enter a password before encrypting.");
  }
  if (plaintext.byteLength === 0) {
    throw new Error("There is no data to encrypt.");
  }
  const salt = new Uint8Array(16);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const key = await deriveAesKeyFromPassword(password, salt, iterations);
  const aad = new Uint8Array(8);
  aad.set(ENCRYPTED_MAGIC, 0);
  new DataView(aad.buffer).setUint32(4, iterations, false);

  const ct = await rawAes256GcmEncrypt(key, iv, plaintext, aad);
  const packet = new Uint8Array(8 + 16 + 12 + ct.byteLength);
  packet.set(aad, 0);
  packet.set(salt, 8);
  packet.set(iv, 24);
  packet.set(ct, 36);
  return packet;
}

export async function decryptBytesAesGcm(
  packet: Uint8Array,
  password: string
): Promise<Uint8Array> {
  if (!password) {
    throw new Error("Please enter the password that encrypted this data.");
  }
  if (packet.byteLength < 53) {
    throw new Error("That does not look like an encrypted Benchshelf payload.");
  }
  for (let i = 0; i < 4; i += 1) {
    if (packet[i] !== ENCRYPTED_MAGIC[i]) {
      throw new Error("That file does not have a valid Benchshelf BSF1 encryption header.");
    }
  }
  const aad = packet.subarray(0, 8);
  const iterations = new DataView(packet.buffer, packet.byteOffset, packet.byteLength).getUint32(
    4,
    false
  );
  if (iterations < 10_000 || iterations > 2_000_000) {
    throw new Error("Encrypted payload header is out of bounds.");
  }
  const salt = packet.subarray(8, 24);
  const iv = packet.subarray(24, 36);
  const ct = packet.subarray(36);
  const key = await deriveAesKeyFromPassword(password, salt, iterations);
  try {
    return await rawAes256GcmDecrypt(key, iv, ct, aad);
  } catch {
    throw new Error("Incorrect password or damaged ciphertext — decryption failed.");
  }
}

export async function encryptTextAesGcm(
  plaintext: string,
  password: string,
  iterations = PBKDF2_ITERATIONS
): Promise<string> {
  if (!plaintext) {
    throw new Error("Please enter text to encrypt.");
  }
  const packet = await encryptBytesAesGcm(
    new TextEncoder().encode(plaintext),
    password,
    iterations
  );
  return `${ENCRYPTED_TEXT_PREFIX}:${bytesToUrlSafeB64(packet)}`;
}

export async function decryptTextAesGcm(envelope: string, password: string): Promise<string> {
  const cleaned = envelope.trim();
  if (!cleaned.startsWith(`${ENCRYPTED_TEXT_PREFIX}:`)) {
    throw new Error("Encrypted text must start with the BSF1: prefix.");
  }
  let packet: Uint8Array;
  try {
    packet = urlSafeB64ToBytes(cleaned.slice(ENCRYPTED_TEXT_PREFIX.length + 1));
  } catch {
    throw new Error("Could not decode the encrypted Base64 payload.");
  }
  const pt = await decryptBytesAesGcm(packet, password);
  return new TextDecoder("utf-8", { fatal: true }).decode(pt);
}
