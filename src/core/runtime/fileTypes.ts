import { isTauri } from "./env";

export interface ToolboxFile {
  name: string;
  size: number;
  type: string;
  nativePath?: string;
  /** Underlying browser File when picked or dropped in web mode */
  browserFile?: File;
  /** Optional in-memory bytes cache */
  bytes?: Uint8Array;
}

export function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  if (idx <= 0) return "";
  return filename.slice(idx).toLowerCase();
}

export function replaceExtension(filename: string, nextExt: string, suffix = ""): string {
  const normalizedExt = nextExt.startsWith(".") ? nextExt : `.${nextExt}`;
  const idx = filename.lastIndexOf(".");
  const base = idx > 0 ? filename.slice(0, idx) : filename;
  return `${base}${suffix}${normalizedExt}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function fromBrowserFile(file: File): ToolboxFile {
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    browserFile: file,
  };
}

export async function fromNativePath(nativePath: string): Promise<ToolboxFile> {
  const { invoke } = await import("@tauri-apps/api/core");
  const meta = await invoke<{ name: string; size: number }>("get_file_metadata", {
    path: nativePath,
  });
  return {
    name: meta.name,
    size: meta.size,
    type: "",
    nativePath,
  };
}

export async function readToolboxFileBytes(file: ToolboxFile): Promise<Uint8Array> {
  if (file.bytes) return file.bytes;
  if (file.browserFile) {
    const buffer = await file.browserFile.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    file.bytes = bytes;
    return bytes;
  }
  if (file.nativePath && isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const raw = await invoke<number[]>("read_file_bytes", { path: file.nativePath });
    const bytes = new Uint8Array(raw);
    file.bytes = bytes;
    return bytes;
  }
  throw new Error("Could not read that file. Please choose it again.");
}

export async function readToolboxFileText(file: ToolboxFile): Promise<string> {
  const bytes = await readToolboxFileBytes(file);
  return new TextDecoder("utf-8").decode(bytes);
}

export async function pickFilesWithDialog(options: {
  multiple?: boolean;
  accept?: string[];
}): Promise<ToolboxFile[]> {
  if (isTauri()) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const extensions = (options.accept ?? [])
      .map((ext) => ext.replace(/^\./, "").toLowerCase())
      .filter((ext) => ext !== "*" && ext.length > 0);
    const selected = await open({
      multiple: Boolean(options.multiple),
      filters:
        extensions.length > 0
          ? [
              {
                name: "Supported files",
                extensions,
              },
            ]
          : undefined,
    });
    if (!selected) return [];
    const paths = Array.isArray(selected) ? selected : [selected];
    return Promise.all(paths.map(fromNativePath));
  }
  return [];
}

export interface SavePreferences {
  defaultOutputDir: string | null;
  askBeforeSaving: boolean;
}

let activeSavePrefs: SavePreferences = {
  defaultOutputDir: null,
  askBeforeSaving: true,
};

let lastSavedNativePath: string | null = null;
const saveListeners = new Set<(path: string | null) => void>();

export function setSavePreferences(prefs: SavePreferences): void {
  activeSavePrefs = prefs;
}

export function getLastSavedNativePath(): string | null {
  return lastSavedNativePath;
}

export function subscribeLastSavedPath(listener: (path: string | null) => void): () => void {
  saveListeners.add(listener);
  return () => saveListeners.delete(listener);
}

export function notifyLastSavedPath(savedPath: string | null) {
  lastSavedNativePath = savedPath;
  for (const fn of saveListeners) fn(savedPath);
}

/**
 * Resolves a native desktop save path honoring user settings ("Default save folder"
 * and "Ask where to save"), guaranteeing non-overwriting filenames.
 */
function joinDefaultOutputPath(dir: string, fileName: string): string {
  const sep = dir.includes("\\") ? "\\" : "/";
  return `${dir.replace(/[\\/]+$/, "")}${sep}${fileName}`;
}

/** Returns OS-appropriate label for revealing a saved file in the system file manager. */
export function getRevealInFileManagerLabel(): string {
  if (typeof navigator === "undefined") return "Show in Finder";
  const ua = `${navigator.platform ?? ""} ${navigator.userAgent ?? ""}`.toLowerCase();
  if (ua.includes("win")) return "Show in Explorer";
  if (ua.includes("linux")) return "Show in folder";
  return "Show in Finder";
}

export async function resolveTargetOutputPath(suggestedName: string): Promise<string | null> {
  if (!isTauri()) return null;
  const safeName = suggestedName.trim() || "benchshelf-output";
  const { invoke } = await import("@tauri-apps/api/core");

  if (!activeSavePrefs.askBeforeSaving && activeSavePrefs.defaultOutputDir) {
    return invoke<string>("resolve_unique_output_path", {
      dir: activeSavePrefs.defaultOutputDir,
      fileName: safeName,
    });
  }

  const { save } = await import("@tauri-apps/plugin-dialog");
  const defaultPath = activeSavePrefs.defaultOutputDir
    ? joinDefaultOutputPath(activeSavePrefs.defaultOutputDir, safeName)
    : safeName;
  const picked = await save({ defaultPath });
  return picked || null;
}

export async function pickDirectoryWithDialog(): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await import("@tauri-apps/plugin-dialog");
  const selected = await open({ directory: true, multiple: false });
  return typeof selected === "string" && selected ? selected : null;
}

export async function revealSavedFileInFinder(targetPath: string): Promise<void> {
  if (!isTauri() || !targetPath) return;
  const { invoke } = await import("@tauri-apps/api/core");
  await invoke("reveal_in_finder", { path: targetPath });
}

/**
 * Ensures suggested filenames always carry a non-overwriting suffix (e.g. "-output")
 * if no suffix was specified, and writes safely using user save preferences.
 */
export async function saveOutputFile(
  data: Uint8Array | string,
  suggestedName: string,
  mimeType = "application/octet-stream"
): Promise<boolean> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const safeName = suggestedName.trim() || "benchshelf-output";

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");

    if (!activeSavePrefs.askBeforeSaving && activeSavePrefs.defaultOutputDir) {
      const savedPath = await invoke<string>("write_file_unique_bytes", {
        dir: activeSavePrefs.defaultOutputDir,
        fileName: safeName,
        bytes: Array.from(bytes),
      });
      notifyLastSavedPath(savedPath);
      return true;
    }

    const { save } = await import("@tauri-apps/plugin-dialog");
    const defaultPath = activeSavePrefs.defaultOutputDir
      ? joinDefaultOutputPath(activeSavePrefs.defaultOutputDir, safeName)
      : safeName;
    const targetPath = await save({ defaultPath });
    if (!targetPath) return false;
    await invoke("write_file_bytes", {
      path: targetPath,
      bytes: Array.from(bytes),
    });
    notifyLastSavedPath(targetPath);
    return true;
  }

  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notifyLastSavedPath(null);
  return true;
}

export function formatSavingsSummary(
  inputSize: number,
  outputSize: number
): {
  headline: string;
  detail: string;
} {
  const from = formatBytes(inputSize);
  const to = formatBytes(outputSize);
  if (inputSize <= 0) {
    return { headline: `Done. Output is ${to}`, detail: "Ready to save" };
  }
  const diff = inputSize - outputSize;
  const pct = Math.round((Math.abs(diff) / inputSize) * 100);
  if (diff > 0) {
    return {
      headline: `Done. ${from} \u2192 ${to}`,
      detail: `You saved ${pct}%`,
    };
  }
  if (diff === 0) {
    return {
      headline: `Done. ${from} \u2192 ${to}`,
      detail: "Same file size",
    };
  }
  return {
    headline: `Done. ${from} \u2192 ${to}`,
    detail: `${pct}% larger than original`,
  };
}
