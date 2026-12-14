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
