import { isTauri } from "../runtime/env";
import { createZipArchive } from "./zipEngine";

export type ImageFormat = "jpg" | "png" | "webp" | "bmp" | "gif";
export type ImageRotateAction = "cw90" | "ccw90" | "180" | "flip-h" | "flip-v";

export interface ImageProcessOptions {
  operation: "compress" | "resize" | "convert" | "crop" | "rotate";
  format?: ImageFormat;
  quality?: number; // 1..100
  width?: number;
  height?: number;
  keepAspect?: boolean;
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  rotateAction?: ImageRotateAction;
  background?: string; // e.g. "#FFFFFF" when flattening transparency to JPG
}

export interface ImageProcessOutput {
  bytes: Uint8Array;
  width: number;
  height: number;
  format: ImageFormat;
}

export const FORMAT_TO_MIME: Record<ImageFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  bmp: "image/bmp",
  gif: "image/gif",
};

export function detectImageFormatFromBytes(bytes: Uint8Array): ImageFormat | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return "gif";
  }
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "bmp";
  }
  return null;
}

export function detectImageFormat(bytes: Uint8Array, filename = ""): ImageFormat | null {
  const fromBytes = detectImageFormatFromBytes(bytes);
  if (fromBytes) return fromBytes;
  const lower = filename.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "jpg";
  if (lower.endsWith(".png")) return "png";
  if (lower.endsWith(".webp")) return "webp";
  if (lower.endsWith(".gif")) return "gif";
  if (lower.endsWith(".bmp")) return "bmp";
  return null;
}

export function validateImageBytes(bytes: Uint8Array, _filename = ""): ImageFormat {
  if (bytes.byteLength === 0) {
    throw new Error("That image file is empty.");
  }
  const detected = detectImageFormatFromBytes(bytes);
  if (!detected) {
    throw new Error(
      "That file does not look like a supported image (JPG, PNG, WebP, GIF, or BMP)."
    );
  }
  return detected;
}

export function computeAspectDimensions(
  origWidth: number,
  origHeight: number,
  targetWidth?: number,
  targetHeight?: number,
  keepAspect = true
): { width: number; height: number } {
  if (origWidth <= 0 || origHeight <= 0) {
    throw new Error("Image dimensions must be positive.");
  }
  if (!keepAspect) {
    return {
      width: Math.max(1, Math.round(targetWidth ?? origWidth)),
      height: Math.max(1, Math.round(targetHeight ?? origHeight)),
    };
  }
  if (targetWidth && !targetHeight) {
    const w = Math.max(1, Math.round(targetWidth));
    const h = Math.max(1, Math.round((origHeight * w) / origWidth));
    return { width: w, height: h };
  }
  if (targetHeight && !targetWidth) {
    const h = Math.max(1, Math.round(targetHeight));
    const w = Math.max(1, Math.round((origWidth * h) / origHeight));
    return { width: w, height: h };
  }
  if (targetWidth && targetHeight) {
    const scale = Math.min(targetWidth / origWidth, targetHeight / origHeight);
    return {
      width: Math.max(1, Math.round(origWidth * scale)),
      height: Math.max(1, Math.round(origHeight * scale)),
    };
  }
  return { width: origWidth, height: origHeight };
}

async function decodeImageInBrowser(bytes: Uint8Array): Promise<{
  width: number;
  height: number;
  drawTo: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  source: HTMLImageElement;
}> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer]);
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("That file does not look like a valid image."));
      el.src = url;
    });
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      source: img,
      drawTo: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function canvasToFormatBytes(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  quality = 82
): Promise<Uint8Array> {
  const mime = FORMAT_TO_MIME[format] ?? "image/png";
  const q = Math.max(0.1, Math.min(1, quality / 100));
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode the processed image."))),
      mime === "image/bmp" || mime === "image/gif" ? "image/png" : mime,
      q
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Processes an image using the Rust `image` crate in Tauri, or Canvas in browser fallback.
 */
export async function processImage(
  bytes: Uint8Array,
  filename: string,
  options: ImageProcessOptions
): Promise<ImageProcessOutput> {
  const sourceFormat = validateImageBytes(bytes, filename);
  const targetFormat = options.format ?? sourceFormat;

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{
      bytes: number[];
      width: number;
      height: number;
      format: string;
    }>("process_image", {
      req: {
        bytes: Array.from(bytes),
        operation: options.operation,
        format: targetFormat,
        quality: options.quality,
        width: options.width,
        height: options.height,
        keepAspect: options.keepAspect ?? true,
        cropX: options.cropX,
        cropY: options.cropY,
        cropWidth: options.cropWidth,
        cropHeight: options.cropHeight,
        rotateAction: options.rotateAction,
        background: options.background,
      },
    });
    return {
      bytes: new Uint8Array(res.bytes),
      width: res.width,
      height: res.height,
      format: (res.format as ImageFormat) || targetFormat,
    };
  }

  if (typeof document === "undefined") {
    throw new Error("Image processing requires the desktop app or a browser canvas.");
  }

  const decoded = await decodeImageInBrowser(bytes);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  if (options.operation === "crop") {
    const x = Math.max(0, Math.min(decoded.width - 1, options.cropX ?? 0));
    const y = Math.max(0, Math.min(decoded.height - 1, options.cropY ?? 0));
    const w = Math.max(1, Math.min(decoded.width - x, options.cropWidth ?? decoded.width));
    const h = Math.max(1, Math.min(decoded.height - y, options.cropHeight ?? decoded.height));
    canvas.width = w;
    canvas.height = h;
    if (targetFormat === "jpg") {
      ctx.fillStyle = options.background ?? "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(decoded.source, x, y, w, h, 0, 0, w, h);
  } else if (options.operation === "rotate") {
    const action = options.rotateAction ?? "cw90";
    const swap = action === "cw90" || action === "ccw90";
    canvas.width = swap ? decoded.height : decoded.width;
    canvas.height = swap ? decoded.width : decoded.height;
    if (targetFormat === "jpg") {
      ctx.fillStyle = options.background ?? "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    if (action === "cw90") ctx.rotate(Math.PI / 2);
    else if (action === "ccw90") ctx.rotate(-Math.PI / 2);
    else if (action === "180") ctx.rotate(Math.PI);
    else if (action === "flip-h") ctx.scale(-1, 1);
    else if (action === "flip-v") ctx.scale(1, -1);
    ctx.drawImage(decoded.source, -decoded.width / 2, -decoded.height / 2);
    ctx.restore();
  } else if (options.operation === "resize") {
    const dims = computeAspectDimensions(
      decoded.width,
      decoded.height,
      options.width,
      options.height,
      options.keepAspect ?? true
    );
    canvas.width = dims.width;
    canvas.height = dims.height;
    if (targetFormat === "jpg") {
      ctx.fillStyle = options.background ?? "#FFFFFF";
      ctx.fillRect(0, 0, dims.width, dims.height);
    }
    ctx.drawImage(decoded.source, 0, 0, dims.width, dims.height);
  } else {
    canvas.width = decoded.width;
    canvas.height = decoded.height;
    if (targetFormat === "jpg") {
      ctx.fillStyle = options.background ?? "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(decoded.source, 0, 0);
  }

  const outBytes = await canvasToFormatBytes(canvas, targetFormat, options.quality ?? 82);
  return {
    bytes: outBytes,
    width: canvas.width,
    height: canvas.height,
    format: targetFormat,
  };
}

/**
 * Encodes one or more PNG buffers into a standard Windows/Browser multi-size .ico file.
 */
export function encodeIcoFromPngs(entries: Array<{ size: number; png: Uint8Array }>): Uint8Array {
  const count = entries.length;
  const headerSize = 6 + count * 16;
  const totalSize = headerSize + entries.reduce((sum, e) => sum + e.png.byteLength, 0);
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, count, true);

  let offset = headerSize;
  entries.forEach((entry, idx) => {
    const dirOffset = 6 + idx * 16;
    out[dirOffset] = entry.size >= 256 ? 0 : entry.size;
    out[dirOffset + 1] = entry.size >= 256 ? 0 : entry.size;
    out[dirOffset + 2] = 0;
    out[dirOffset + 3] = 0;
    view.setUint16(dirOffset + 4, 1, true);
    view.setUint16(dirOffset + 6, 32, true);
    view.setUint32(dirOffset + 8, entry.png.byteLength, true);
    view.setUint32(dirOffset + 12, offset, true);
    out.set(entry.png, offset);
    offset += entry.png.byteLength;
  });

  return out;
}

export async function generateFaviconPackZip(
  bytes: Uint8Array,
  filename: string
): Promise<Uint8Array> {
  validateImageBytes(bytes, filename);

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const raw = await invoke<number[]>("generate_favicon_pack", {
      bytes: Array.from(bytes),
    });
    return new Uint8Array(raw);
  }

  const sizes = [16, 32, 48, 180, 192, 512];
  const pngBySize: Array<{ size: number; png: Uint8Array }> = [];

  for (const size of sizes) {
    const resized = await processImage(bytes, filename, {
      operation: "resize",
      format: "png",
      width: size,
      height: size,
      keepAspect: false,
    });
    pngBySize.push({ size, png: resized.bytes });
  }

  const ico = encodeIcoFromPngs(pngBySize.filter((p) => p.size <= 48));
  const manifestJson = JSON.stringify(
    {
      name: "Website",
      short_name: "Site",
      icons: [
        { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
      ],
      theme_color: "#ffffff",
      background_color: "#ffffff",
      display: "standalone",
    },
    null,
    2
  );

  return createZipArchive(
    [
      { name: "favicon.ico", bytes: ico },
      { name: "favicon-16x16.png", bytes: pngBySize[0].png },
      { name: "favicon-32x32.png", bytes: pngBySize[1].png },
      { name: "favicon-48x48.png", bytes: pngBySize[2].png },
      { name: "apple-touch-icon.png", bytes: pngBySize[3].png },
      { name: "android-chrome-192x192.png", bytes: pngBySize[4].png },
      { name: "android-chrome-512x512.png", bytes: pngBySize[5].png },
      { name: "site.webmanifest", bytes: new TextEncoder().encode(manifestJson) },
    ],
    "balanced"
  );
}
