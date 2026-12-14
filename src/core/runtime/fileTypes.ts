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

export async function saveOutputFile(
  data: Uint8Array | string,
  suggestedName: string,
  mimeType = "application/octet-stream"
): Promise<boolean> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;

  if (isTauri()) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const { invoke } = await import("@tauri-apps/api/core");
    const targetPath = await save({
      defaultPath: suggestedName,
    });
    if (!targetPath) return false;
    await invoke("write_file_bytes", {
      path: targetPath,
      bytes: Array.from(bytes),
    });
    return true;
  }

  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = suggestedName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
