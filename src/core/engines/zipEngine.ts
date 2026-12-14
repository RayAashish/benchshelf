import { unzipSync, zipSync } from "fflate";
import { isTauri } from "../runtime/env";

export interface ZipInputEntry {
  name: string;
  bytes: Uint8Array;
}

export interface ZipEntryMetadata {
  name: string;
  size: number;
  compressedSize: number;
  isDir: boolean;
}

export interface ExtractedEntry {
  name: string;
  bytes: Uint8Array;
}

export type ZipLevel = "store" | "balanced" | "smallest";

function sanitizeEntryName(raw: string): string {
  const normalized = raw.replaceAll("\\", "/").replace(/^\/+/, "");
  const parts = normalized.split("/").filter((part) => part && part !== ".");
  if (parts.length === 0 || parts.some((p) => p === "..")) {
    throw new Error(`Unsafe file path in archive: ${raw}`);
  }
  return parts.join("/");
}

/**
 * Creates a ZIP archive locally (Rust `zip` crate in Tauri, `fflate` in browser/tests).
 */
export async function createZipArchive(
  items: ZipInputEntry[],
  level: ZipLevel = "balanced"
): Promise<Uint8Array> {
  if (items.length === 0) {
    throw new Error("Please add at least one file to pack into a ZIP.");
  }

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const raw = await invoke<number[]>("zip_create", {
      items: items.map((item) => ({
        name: sanitizeEntryName(item.name),
        bytes: Array.from(item.bytes),
      })),
      level,
    });
    return new Uint8Array(raw);
  }

  const levelNum = level === "store" ? 0 : level === "smallest" ? 9 : 6;
  const archiveMap: Record<string, Uint8Array> = {};
  for (const item of items) {
    const safeName = sanitizeEntryName(item.name);
    archiveMap[safeName] = item.bytes;
  }
  return zipSync(archiveMap, { level: levelNum as 0 | 6 | 9 });
}

export async function inspectZipArchive(bytes: Uint8Array): Promise<ZipEntryMetadata[]> {
  if (bytes.byteLength === 0) {
    throw new Error("That file is empty.");
  }

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const raw = await invoke<
      Array<{ name: string; size: number; compressed_size: number; is_dir: boolean }>
    >("zip_inspect", { bytes: Array.from(bytes) });
    return raw.map((entry) => ({
      name: entry.name,
      size: entry.size,
      compressedSize: entry.compressed_size,
      isDir: entry.is_dir,
    }));
  }

  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(bytes);
  } catch {
    throw new Error("That file does not look like a valid ZIP archive.");
  }

  return Object.entries(unzipped).map(([name, content]) => ({
    name,
    size: content.byteLength,
    compressedSize: content.byteLength,
    isDir: name.endsWith("/"),
  }));
}

export async function extractZipArchive(bytes: Uint8Array): Promise<ExtractedEntry[]> {
  if (bytes.byteLength === 0) {
    throw new Error("That file is empty.");
  }

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const raw = await invoke<Array<{ name: string; bytes: number[] }>>("zip_extract", {
      bytes: Array.from(bytes),
    });
    return raw.map((entry) => ({
      name: entry.name,
      bytes: new Uint8Array(entry.bytes),
    }));
  }

  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(bytes);
  } catch {
    throw new Error("That file does not look like a valid ZIP archive.");
  }

  const entries: ExtractedEntry[] = [];
  for (const [name, content] of Object.entries(unzipped)) {
    if (name.endsWith("/")) continue;
    entries.push({
      name: sanitizeEntryName(name),
      bytes: content,
    });
  }
  return entries;
}
