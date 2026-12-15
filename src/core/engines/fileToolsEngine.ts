import { diffLines } from "diff";
import { sha256Bytes } from "./securityEngine";

export interface FileSignatureInfo {
  detectedType: string;
  extension: string;
  mime: string;
  categoryHint: string;
  declaredExtension: string;
  extensionMatches: boolean;
}

const SIGNATURES: Array<{
  label: string;
  ext: string;
  mime: string;
  category: string;
  match: (bytes: Uint8Array) => boolean;
}> = [
  {
    label: "PNG Image",
    ext: "png",
    mime: "image/png",
    category: "Image",
    match: (b) => b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    label: "JPEG Photo",
    ext: "jpg",
    mime: "image/jpeg",
    category: "Image",
    match: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    label: "GIF Image",
    ext: "gif",
    mime: "image/gif",
    category: "Image",
    match: (b) => b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38,
  },
  {
    label: "WebP Image",
    ext: "webp",
    mime: "image/webp",
    category: "Image",
    match: (b) =>
      b.length >= 12 &&
      String.fromCharCode(b[0], b[1], b[2], b[3]) === "RIFF" &&
      String.fromCharCode(b[8], b[9], b[10], b[11]) === "WEBP",
  },
  {
    label: "BMP Bitmap",
    ext: "bmp",
    mime: "image/bmp",
    category: "Image",
    match: (b) => b.length >= 2 && b[0] === 0x42 && b[1] === 0x4d,
  },
  {
    label: "PDF Document",
    ext: "pdf",
    mime: "application/pdf",
    category: "Document",
    match: (b) => b.length >= 5 && String.fromCharCode(...b.subarray(0, 5)) === "%PDF-",
  },
  {
    label: "ZIP / Office OpenXML Archive",
    ext: "zip",
    mime: "application/zip",
    category: "Archive",
    match: (b) =>
      b.length >= 4 &&
      b[0] === 0x50 &&
      b[1] === 0x4b &&
      ((b[2] === 0x03 && b[3] === 0x04) || (b[2] === 0x05 && b[3] === 0x06)),
  },
  {
    label: "GZIP Compressed Archive",
    ext: "gz",
    mime: "application/gzip",
    category: "Archive",
    match: (b) => b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b,
  },
  {
    label: "WAVE Audio",
    ext: "wav",
    mime: "audio/wav",
    category: "Audio",
    match: (b) =>
      b.length >= 12 &&
      String.fromCharCode(b[0], b[1], b[2], b[3]) === "RIFF" &&
      String.fromCharCode(b[8], b[9], b[10], b[11]) === "WAVE",
  },
  {
    label: "MP3 Audio",
    ext: "mp3",
    mime: "audio/mpeg",
    category: "Audio",
    match: (b) =>
      (b.length >= 3 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) ||
      (b.length >= 2 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0),
  },
  {
    label: "ISO Base Media / MP4 / HEIC",
    ext: "mp4",
    mime: "video/mp4",
    category: "Media",
    match: (b) => b.length >= 12 && String.fromCharCode(b[4], b[5], b[6], b[7]) === "ftyp",
  },
  {
    label: "WebAssembly Module",
    ext: "wasm",
    mime: "application/wasm",
    category: "Binary",
    match: (b) => b.length >= 4 && b[0] === 0x00 && b[1] === 0x61 && b[2] === 0x73 && b[3] === 0x6d,
  },
  {
    label: "TrueType Font",
    ext: "ttf",
    mime: "font/ttf",
    category: "Font",
    match: (b) => b.length >= 4 && b[0] === 0x00 && b[1] === 0x01 && b[2] === 0x00 && b[3] === 0x00,
  },
  {
    label: "OpenType Font",
    ext: "otf",
    mime: "font/otf",
    category: "Font",
    match: (b) => b.length >= 4 && String.fromCharCode(b[0], b[1], b[2], b[3]) === "OTTO",
  },
];

export function looksLikeUtf8Text(bytes: Uint8Array): boolean {
  if (bytes.byteLength === 0) return true;
  const sample = bytes.subarray(0, Math.min(bytes.byteLength, 4096));
  let suspicious = 0;
  for (let i = 0; i < sample.length; i++) {
    const b = sample[i];
    if (b === 0) return false;
    if (b < 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d) {
      suspicious++;
    }
  }
  return suspicious / sample.length < 0.05;
}

export function detectFileSignature(bytes: Uint8Array, filename = ""): FileSignatureInfo {
  const declaredExtension = filename.includes(".") ? filename.split(".").pop()!.toLowerCase() : "";

  for (const sig of SIGNATURES) {
    if (sig.match(bytes)) {
      if (sig.ext === "mp4" && bytes.byteLength >= 12) {
        const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
        if (["heic", "heix", "mif1"].includes(brand)) {
          return {
            detectedType: "HEIC Image",
            extension: "heic",
            mime: "image/heic",
            categoryHint: "Image",
            declaredExtension,
            extensionMatches: !declaredExtension || ["heic", "heif"].includes(declaredExtension),
          };
        }
        if (brand === "avif") {
          return {
            detectedType: "AVIF Image",
            extension: "avif",
            mime: "image/avif",
            categoryHint: "Image",
            declaredExtension,
            extensionMatches: !declaredExtension || declaredExtension === "avif",
          };
        }
      }

      if (sig.ext === "zip" && ["docx", "xlsx", "pptx"].includes(declaredExtension)) {
        return {
          detectedType: `Office Document (.${declaredExtension})`,
          extension: declaredExtension,
          mime: "application/zip",
          categoryHint: "Document",
          declaredExtension,
          extensionMatches: true,
        };
      }

      const jpgAlias = sig.ext === "jpg" && declaredExtension === "jpeg";
      const matches = !declaredExtension || declaredExtension === sig.ext || jpgAlias;
      return {
        detectedType: sig.label,
        extension: sig.ext,
        mime: sig.mime,
        categoryHint: sig.category,
        declaredExtension,
        extensionMatches: matches,
      };
    }
  }

  const isText = looksLikeUtf8Text(bytes);
  return {
    detectedType: isText ? "Plain Text / UTF-8" : "Binary Data",
    extension: isText ? "txt" : "bin",
    mime: isText ? "text/plain" : "application/octet-stream",
    categoryHint: isText ? "Text" : "Binary",
    declaredExtension,
    extensionMatches: isText
      ? !declaredExtension ||
        [
          "txt",
          "md",
          "csv",
          "json",
          "yaml",
          "yml",
          "xml",
          "html",
          "svg",
          "css",
          "js",
          "ts",
          "log",
        ].includes(declaredExtension)
      : true,
  };
}

export interface FileDetailsSummary {
  name: string;
  byteSize: number;
  sha256: string;
  signature: FileSignatureInfo;
  hexPreview: string;
  lineCount: number | null;
}

export async function inspectFileDetails(
  bytes: Uint8Array,
  filename: string
): Promise<FileDetailsSummary> {
  const sha256 = await sha256Bytes(bytes);
  const signature = detectFileSignature(bytes, filename);
  const previewLen = Math.min(bytes.byteLength, 32);
  const hexPreview = Array.from(bytes.subarray(0, previewLen), (b) =>
    b.toString(16).padStart(2, "0").toUpperCase()
  ).join(" ");
  let lineCount: number | null = null;
  if (signature.categoryHint === "Text") {
    const text = new TextDecoder().decode(bytes);
    lineCount = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
  }
  return {
    name: filename,
    byteSize: bytes.byteLength,
    sha256,
    signature,
    hexPreview,
    lineCount,
  };
}

export interface FileComparisonReport {
  identical: boolean;
  sizeA: number;
  sizeB: number;
  sha256A: string;
  sha256B: string;
  firstDifferenceOffset: number | null;
  textDiffPreview: string | null;
}

export async function compareTwoFiles(
  bytesA: Uint8Array,
  bytesB: Uint8Array
): Promise<FileComparisonReport> {
  const [sha256A, sha256B] = await Promise.all([sha256Bytes(bytesA), sha256Bytes(bytesB)]);
  let firstDifferenceOffset: number | null = null;
  const minLen = Math.min(bytesA.byteLength, bytesB.byteLength);
  for (let i = 0; i < minLen; i++) {
    if (bytesA[i] !== bytesB[i]) {
      firstDifferenceOffset = i;
      break;
    }
  }
  if (firstDifferenceOffset === null && bytesA.byteLength !== bytesB.byteLength) {
    firstDifferenceOffset = minLen;
  }

  let textDiffPreview: string | null = null;
  if (looksLikeUtf8Text(bytesA) && looksLikeUtf8Text(bytesB)) {
    const textA = new TextDecoder().decode(bytesA);
    const textB = new TextDecoder().decode(bytesB);
    const parts = diffLines(textA, textB);
    textDiffPreview = parts
      .slice(0, 40)
      .map((part) => {
        const prefix = part.added ? "+ " : part.removed ? "- " : "  ";
        return part.value
          .replace(/\n$/, "")
          .split("\n")
          .map((line) => `${prefix}${line}`)
          .join("\n");
      })
      .join("\n");
  }

  return {
    identical: sha256A === sha256B && bytesA.byteLength === bytesB.byteLength,
    sizeA: bytesA.byteLength,
    sizeB: bytesB.byteLength,
    sha256A,
    sha256B,
    firstDifferenceOffset,
    textDiffPreview,
  };
}

export interface DuplicateGroup {
  sha256: string;
  size: number;
  files: string[];
  wastedBytes: number;
}

export async function findDuplicateFiles(
  files: Array<{ name: string; bytes: Uint8Array }>
): Promise<{
  totalFiles: number;
  uniqueCount: number;
  duplicateGroups: DuplicateGroup[];
  wastedBytes: number;
}> {
  if (files.length === 0) {
    throw new Error("Add at least two files to scan for duplicates.");
  }
  const byHash = new Map<string, { size: number; names: string[] }>();
  for (const file of files) {
    const hash = await sha256Bytes(file.bytes);
    const key = `${file.bytes.byteLength}:${hash}`;
    const existing = byHash.get(key);
    if (existing) {
      existing.names.push(file.name);
    } else {
      byHash.set(key, { size: file.bytes.byteLength, names: [file.name] });
    }
  }

  const duplicateGroups: DuplicateGroup[] = [];
  let wastedBytes = 0;
  for (const [key, group] of byHash.entries()) {
    if (group.names.length > 1) {
      const sha256 = key.split(":")[1];
      const wasted = group.size * (group.names.length - 1);
      wastedBytes += wasted;
      duplicateGroups.push({
        sha256,
        size: group.size,
        files: group.names,
        wastedBytes: wasted,
      });
    }
  }

  return {
    totalFiles: files.length,
    uniqueCount: byHash.size,
    duplicateGroups,
    wastedBytes,
  };
}

export interface FileSizeAnalysis {
  totalFiles: number;
  totalBytes: number;
  byExtension: Array<{
    extension: string;
    count: number;
    totalBytes: number;
    sharePercent: number;
  }>;
  largestFiles: Array<{ name: string; size: number; sharePercent: number }>;
  emptyCount: number;
}

export function analyzeFileSizes(
  files: Array<{ name: string; bytes: Uint8Array }>
): FileSizeAnalysis {
  if (files.length === 0) {
    throw new Error("Add one or more files to analyze sizes.");
  }
  const totalBytes = files.reduce((acc, f) => acc + f.bytes.byteLength, 0);
  const extMap = new Map<string, { count: number; totalBytes: number }>();
  let emptyCount = 0;

  for (const file of files) {
    if (file.bytes.byteLength === 0) emptyCount++;
    const ext = file.name.includes(".")
      ? `.${file.name.split(".").pop()!.toLowerCase()}`
      : "(no extension)";
    const cur = extMap.get(ext) ?? { count: 0, totalBytes: 0 };
    cur.count += 1;
    cur.totalBytes += file.bytes.byteLength;
    extMap.set(ext, cur);
  }

  const byExtension = Array.from(extMap.entries())
    .map(([extension, info]) => ({
      extension,
      count: info.count,
      totalBytes: info.totalBytes,
      sharePercent: totalBytes > 0 ? Number(((info.totalBytes / totalBytes) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.totalBytes - a.totalBytes);

  const largestFiles = [...files]
    .sort((a, b) => b.bytes.byteLength - a.bytes.byteLength)
    .map((f) => ({
      name: f.name,
      size: f.bytes.byteLength,
      sharePercent:
        totalBytes > 0 ? Number(((f.bytes.byteLength / totalBytes) * 100).toFixed(1)) : 0,
    }));

  return {
    totalFiles: files.length,
    totalBytes,
    byExtension,
    largestFiles,
    emptyCount,
  };
}

export interface BatchRenameOptions {
  find?: string;
  replace?: string;
  prefix?: string;
  suffix?: string;
  caseMode?: "preserve" | "lowercase" | "uppercase" | "slug";
  addSequence?: boolean;
  startNumber?: number;
  padLength?: number;
}

export interface BatchRenameItem {
  original: string;
  renamed: string;
}

export function computeBatchRenamePlan(
  names: string[],
  opts: BatchRenameOptions = {}
): BatchRenameItem[] {
  if (names.length === 0) {
    throw new Error("Add at least one file to preview renames.");
  }

  const used = new Set<string>();
  const start = opts.startNumber ?? 1;
  const pad = Math.max(1, Math.min(6, opts.padLength ?? 3));

  return names.map((original, idx) => {
    const dotIdx = original.lastIndexOf(".");
    const hasExt = dotIdx > 0;
    const rawStem = hasExt ? original.slice(0, dotIdx) : original;
    const ext = hasExt ? original.slice(dotIdx) : "";

    let stem = rawStem;
    if (opts.find) {
      stem = stem.split(opts.find).join(opts.replace ?? "");
    }

    switch (opts.caseMode) {
      case "lowercase":
        stem = stem.toLowerCase();
        break;
      case "uppercase":
        stem = stem.toUpperCase();
        break;
      case "slug":
        stem = stem
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
        break;
      default:
        break;
    }

    if (!stem.trim()) stem = "file";

    const seq = opts.addSequence ? `-${String(start + idx).padStart(pad, "0")}` : "";
    let candidate = `${opts.prefix ?? ""}${stem}${opts.suffix ?? ""}${seq}${ext}`;

    // Sanitize path traversal characters
    candidate = candidate.replace(/[/\\]/g, "-");
    if (used.has(candidate)) {
      let n = 2;
      const baseCandidate = `${opts.prefix ?? ""}${stem}${opts.suffix ?? ""}${seq}`;
      while (used.has(`${baseCandidate}-${n}${ext}`)) {
        n++;
      }
      candidate = `${baseCandidate}-${n}${ext}`;
    }
    used.add(candidate);
    return { original, renamed: candidate };
  });
}
