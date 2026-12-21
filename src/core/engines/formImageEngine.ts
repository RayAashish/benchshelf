import { isTauri } from "../runtime/env";
import {
  detectImageFormat,
  detectImageFormatFromBytes,
  processImage,
  type ImageFormat,
} from "./imageEngine";

export type PhysicalUnit = "px" | "mm" | "cm" | "in";
export type FitMode = "fit" | "fill" | "stretch";

const IEEE_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = IEEE_CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function convertPhysicalToPixels(value: number, unit: PhysicalUnit, dpi: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const safeDpi = Math.max(1, Math.min(2400, Math.round(dpi || 300)));
  switch (unit) {
    case "px":
      return Math.max(1, Math.round(value));
    case "in":
      return Math.max(1, Math.round(value * safeDpi));
    case "cm":
      return Math.max(1, Math.round((value / 2.54) * safeDpi));
    case "mm":
      return Math.max(1, Math.round((value / 25.4) * safeDpi));
  }
}

export function convertPixelsToPhysical(px: number, unit: PhysicalUnit, dpi: number): number {
  const safeDpi = Math.max(1, Math.min(2400, Math.round(dpi || 300)));
  switch (unit) {
    case "px":
      return px;
    case "in":
      return Number((px / safeDpi).toFixed(2));
    case "cm":
      return Number(((px / safeDpi) * 2.54).toFixed(2));
    case "mm":
      return Number(((px / safeDpi) * 25.4).toFixed(1));
  }
}

/** Inserts or updates JFIF APP0 DPI density (`units = 1`, `x = dpi`, `y = dpi`). */
export function injectJpegDpi(jpeg: Uint8Array, dpi: number): Uint8Array {
  if (jpeg.length < 4 || jpeg[0] !== 0xff || jpeg[1] !== 0xd8) return jpeg;
  const safeDpi = Math.max(1, Math.min(65535, Math.round(dpi)));
  const hi = (safeDpi >> 8) & 0xff;
  const lo = safeDpi & 0xff;

  let pos = 2;
  while (pos + 4 <= jpeg.length && jpeg[pos] === 0xff) {
    const marker = jpeg[pos + 1];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8)) {
      pos += 2;
      continue;
    }
    const segLen = (jpeg[pos + 2] << 8) | jpeg[pos + 3];
    if (segLen < 2 || pos + 2 + segLen > jpeg.length) break;
    if (
      marker === 0xe0 &&
      segLen >= 16 &&
      jpeg[pos + 4] === 0x4a &&
      jpeg[pos + 5] === 0x46 &&
      jpeg[pos + 6] === 0x49 &&
      jpeg[pos + 7] === 0x46 &&
      jpeg[pos + 8] === 0x00
    ) {
      const out = new Uint8Array(jpeg);
      out[pos + 11] = 1;
      out[pos + 12] = hi;
      out[pos + 13] = lo;
      out[pos + 14] = hi;
      out[pos + 15] = lo;
      return out;
    }
    pos += 2 + segLen;
  }

  const app0 = new Uint8Array([
    0xff,
    0xe0,
    0x00,
    0x10,
    0x4a,
    0x46,
    0x49,
    0x46,
    0x00,
    0x01,
    0x01,
    0x01,
    hi,
    lo,
    hi,
    lo,
    0,
    0,
  ]);
  const out = new Uint8Array(jpeg.length + app0.length);
  out.set(jpeg.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(jpeg.subarray(2), 2 + app0.length);
  return out;
}

/** Inserts or updates PNG `pHYs` chunk encoding exact pixels-per-meter for `dpi`. */
export function injectPngDpi(png: Uint8Array, dpi: number): Uint8Array {
  const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10];
  if (png.length < 33 || PNG_SIG.some((b, i) => png[i] !== b)) return png;

  const ppm = Math.max(1, Math.round(dpi / 0.0254));
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9, false);
  chunk[4] = 0x70; // p
  chunk[5] = 0x48; // H
  chunk[6] = 0x59; // Y
  chunk[7] = 0x73; // s
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  chunk[16] = 1; // meters
  const crcVal = crc32(chunk.subarray(4, 17));
  view.setUint32(17, crcVal, false);

  const chunks: Uint8Array[] = [png.subarray(0, 8)];
  let pos = 8;
  let inserted = false;
  while (pos + 12 <= png.length) {
    const chunkView = new DataView(png.buffer, png.byteOffset + pos, 8);
    const len = chunkView.getUint32(0, false);
    const end = pos + 12 + len;
    if (end > png.length) return png;
    const type = String.fromCharCode(png[pos + 4], png[pos + 5], png[pos + 6], png[pos + 7]);
    if (type === "pHYs") {
      pos = end;
      continue;
    }
    if (!inserted && type === "IDAT") {
      chunks.push(chunk);
      inserted = true;
    }
    chunks.push(png.subarray(pos, end));
    pos = end;
  }

  const totalLen = chunks.reduce((s, c) => s + c.byteLength, 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

export function applyDpiToImageBytes(
  bytes: Uint8Array,
  format: ImageFormat,
  dpi?: number
): Uint8Array {
  if (!dpi || dpi <= 0) return bytes;
  if (format === "jpg") return injectJpegDpi(bytes, dpi);
  if (format === "png") return injectPngDpi(bytes, dpi);
  return bytes;
}

export function readImageDpi(bytes: Uint8Array): number | null {
  const fmt = detectImageFormatFromBytes(bytes);
  if (fmt === "jpg") {
    let pos = 2;
    while (pos + 4 <= bytes.length && bytes[pos] === 0xff) {
      const marker = bytes[pos + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8)) {
        pos += 2;
        continue;
      }
      const segLen = (bytes[pos + 2] << 8) | bytes[pos + 3];
      if (segLen < 2 || pos + 2 + segLen > bytes.length) break;
      if (
        marker === 0xe0 &&
        segLen >= 16 &&
        bytes[pos + 4] === 0x4a &&
        bytes[pos + 5] === 0x46 &&
        bytes[pos + 6] === 0x49 &&
        bytes[pos + 7] === 0x46 &&
        bytes[pos + 8] === 0x00
      ) {
        const units = bytes[pos + 11];
        const x = (bytes[pos + 12] << 8) | bytes[pos + 13];
        if (units === 1 && x > 0) return x;
        if (units === 2 && x > 0) return Math.round(x * 2.54);
        return null;
      }
      pos += 2 + segLen;
    }
  }
  if (fmt === "png") {
    let pos = 8;
    while (pos + 12 <= bytes.length) {
      const view = new DataView(bytes.buffer, bytes.byteOffset + pos, 8);
      const len = view.getUint32(0, false);
      const end = pos + 12 + len;
      if (end > bytes.length) break;
      const type = String.fromCharCode(
        bytes[pos + 4],
        bytes[pos + 5],
        bytes[pos + 6],
        bytes[pos + 7]
      );
      if (type === "pHYs" && len >= 9) {
        const pView = new DataView(bytes.buffer, bytes.byteOffset + pos + 8, 9);
        const ppm = pView.getUint32(0, false);
        const unit = pView.getUint8(8);
        if (unit === 1 && ppm > 0) return Math.round(ppm * 0.0254);
      }
      pos = end;
    }
  }
  return null;
}

export function readImageDimensionsFromHeader(
  bytes: Uint8Array
): { width: number; height: number } | null {
  const fmt = detectImageFormatFromBytes(bytes);
  if (fmt === "png" && bytes.length >= 24) {
    const view = new DataView(bytes.buffer, bytes.byteOffset + 16, 8);
    return { width: view.getUint32(0, false), height: view.getUint32(4, false) };
  }
  if (fmt === "jpg") {
    let pos = 2;
    while (pos + 4 <= bytes.length && bytes[pos] === 0xff) {
      const marker = bytes[pos + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8)) {
        pos += 2;
        continue;
      }
      const len = (bytes[pos + 2] << 8) | bytes[pos + 3];
      if (len < 2 || pos + 2 + len > bytes.length) break;
      if ((marker === 0xc0 || marker === 0xc1 || marker === 0xc2) && pos + 9 < bytes.length) {
        const height = (bytes[pos + 5] << 8) | bytes[pos + 6];
        const width = (bytes[pos + 7] << 8) | bytes[pos + 8];
        return { width, height };
      }
      pos += 2 + len;
    }
  }
  return null;
}

function hasBrowserCanvas(): boolean {
  if (typeof document === "undefined" || typeof URL === "undefined") return false;
  if (typeof URL.createObjectURL !== "function" || typeof Image === "undefined") return false;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return false;
  return true;
}

async function decodeToCanvas(bytes: Uint8Array): Promise<{
  width: number;
  height: number;
  img: HTMLImageElement;
}> {
  if (!hasBrowserCanvas()) {
    throw new Error("Image processing requires the desktop app or a browser canvas.");
  }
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
    return { width: img.naturalWidth, height: img.naturalHeight, img };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function canvasEncode(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  quality = 88
): Promise<Uint8Array> {
  const mime = format === "jpg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
  const q = Math.max(0.1, Math.min(1, quality / 100));
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode processed image."))),
      mime,
      q
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

export async function resizeImageExact(
  bytes: Uint8Array,
  filename: string,
  options: {
    widthPx: number;
    heightPx: number;
    mode: FitMode;
    format?: ImageFormat;
    dpi?: number;
    quality?: number;
    background?: string;
  }
): Promise<{ bytes: Uint8Array; width: number; height: number; format: ImageFormat; dpi: number }> {
  const sourceFmt = detectImageFormat(bytes, filename);
  if (!sourceFmt) {
    throw new Error("That file does not look like a supported image.");
  }
  const format = options.format ?? sourceFmt;
  const dpi = Math.max(1, Math.min(2400, Math.round(options.dpi ?? 300)));
  const widthPx = Math.max(1, Math.min(16000, Math.round(options.widthPx)));
  const heightPx = Math.max(1, Math.min(16000, Math.round(options.heightPx)));

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{ bytes: number[]; width: number; height: number; format: string }>(
      "process_image",
      {
        req: {
          bytes: Array.from(bytes),
          operation: "resize",
          format,
          quality: options.quality ?? 90,
          width: widthPx,
          height: heightPx,
          keepAspect: options.mode !== "stretch",
          fitMode: options.mode,
          dpi,
          background: options.background ?? "#FFFFFF",
        },
      }
    );
    return {
      bytes: applyDpiToImageBytes(new Uint8Array(res.bytes), format, dpi),
      width: res.width,
      height: res.height,
      format: (res.format as ImageFormat) || format,
      dpi,
    };
  }

  const decoded = await decodeToCanvas(bytes);
  let targetW = widthPx;
  let targetH = heightPx;
  if (options.mode === "fit") {
    const scale = Math.min(widthPx / decoded.width, heightPx / decoded.height);
    targetW = Math.max(1, Math.round(decoded.width * scale));
    targetH = Math.max(1, Math.round(decoded.height * scale));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  if (format === "jpg") {
    ctx.fillStyle = options.background ?? "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
  }

  if (options.mode === "fill") {
    const scale = Math.max(targetW / decoded.width, targetH / decoded.height);
    const drawW = decoded.width * scale;
    const drawH = decoded.height * scale;
    const dx = (targetW - drawW) / 2;
    const dy = (targetH - drawH) / 2;
    ctx.drawImage(decoded.img, dx, dy, drawW, drawH);
  } else {
    ctx.drawImage(decoded.img, 0, 0, targetW, targetH);
  }

  const raw = await canvasEncode(canvas, format, options.quality ?? 90);
  return {
    bytes: applyDpiToImageBytes(raw, format, dpi),
    width: targetW,
    height: targetH,
    format,
    dpi,
  };
}

export async function compressImageToTargetSize(
  bytes: Uint8Array,
  filename: string,
  options: {
    maxBytes: number;
    minBytes?: number;
    format?: ImageFormat;
    background?: string;
    dpi?: number;
  }
): Promise<{
  bytes: Uint8Array;
  width: number;
  height: number;
  format: ImageFormat;
  quality: number;
  downscaled: boolean;
}> {
  const sourceFmt = detectImageFormat(bytes, filename);
  if (!sourceFmt) {
    throw new Error("That file does not look like a supported image.");
  }
  const targetFmt = options.format ?? (sourceFmt === "png" ? "jpg" : sourceFmt);
  if (options.maxBytes < 512) {
    throw new Error("Target limit is too small for any valid image. Try at least 2 KB.");
  }
  if (options.minBytes && options.minBytes > options.maxBytes) {
    throw new Error("Minimum size must be smaller than the maximum size.");
  }

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{
      bytes: number[];
      width: number;
      height: number;
      format: string;
      quality: number;
      downscaled: boolean;
    }>("compress_image_to_size", {
      req: {
        bytes: Array.from(bytes),
        format: targetFmt,
        maxBytes: Math.round(options.maxBytes),
        minBytes: options.minBytes ? Math.round(options.minBytes) : undefined,
        background: options.background ?? "#FFFFFF",
      },
    });
    const finalBytes = options.dpi
      ? applyDpiToImageBytes(new Uint8Array(res.bytes), targetFmt, options.dpi)
      : new Uint8Array(res.bytes);
    return {
      bytes: finalBytes,
      width: res.width,
      height: res.height,
      format: (res.format as ImageFormat) || targetFmt,
      quality: res.quality,
      downscaled: res.downscaled,
    };
  }

  const decoded = await decodeToCanvas(bytes);
  const scales = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.35, 0.25, 0.15];
  let smallest = Infinity;

  for (let i = 0; i < scales.length; i++) {
    const w = Math.max(16, Math.round(decoded.width * scales[i]));
    const h = Math.max(16, Math.round(decoded.height * scales[i]));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (targetFmt === "jpg") {
      ctx.fillStyle = options.background ?? "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(decoded.img, 0, 0, w, h);

    if (targetFmt === "jpg" || targetFmt === "webp") {
      let lo = 12;
      let hi = 96;
      let best: { bytes: Uint8Array; q: number } | null = null;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const raw = await canvasEncode(canvas, targetFmt, mid);
        const encoded = options.dpi ? applyDpiToImageBytes(raw, targetFmt, options.dpi) : raw;
        smallest = Math.min(smallest, encoded.byteLength);
        if (encoded.byteLength <= options.maxBytes) {
          best = { bytes: encoded, q: mid };
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }
      if (best) {
        return {
          bytes: best.bytes,
          width: w,
          height: h,
          format: targetFmt,
          quality: best.q,
          downscaled: i > 0,
        };
      }
    } else {
      const raw = await canvasEncode(canvas, targetFmt, 60);
      const encoded = options.dpi ? applyDpiToImageBytes(raw, targetFmt, options.dpi) : raw;
      smallest = Math.min(smallest, encoded.byteLength);
      if (encoded.byteLength <= options.maxBytes) {
        return {
          bytes: encoded,
          width: w,
          height: h,
          format: targetFmt,
          quality: 80,
          downscaled: i > 0,
        };
      }
    }
  }

  throw new Error(
    `Could not make this image smaller than ${(options.maxBytes / 1024).toFixed(1)} KB (smallest possible output was ${(smallest / 1024).toFixed(1)} KB). Try switching to JPG or increasing the size limit.`
  );
}

export async function setImageDpi(
  bytes: Uint8Array,
  filename: string,
  options: { dpi: number; resample: boolean; oldDpi?: number }
): Promise<{ bytes: Uint8Array; width: number; height: number; format: ImageFormat; dpi: number }> {
  const fmt = detectImageFormat(bytes, filename);
  if (!fmt) throw new Error("That file does not look like a supported image.");
  const dpi = Math.max(1, Math.min(2400, Math.round(options.dpi)));

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{ bytes: number[]; width: number; height: number; format: string }>(
      "set_image_dpi",
      {
        req: {
          bytes: Array.from(bytes),
          dpi,
          resample: options.resample,
          oldDpi: options.oldDpi,
        },
      }
    );
    return {
      bytes: applyDpiToImageBytes(
        new Uint8Array(res.bytes),
        (res.format as ImageFormat) || fmt,
        dpi
      ),
      width: res.width,
      height: res.height,
      format: (res.format as ImageFormat) || fmt,
      dpi,
    };
  }

  if (!options.resample && (fmt === "jpg" || fmt === "png")) {
    const dims = readImageDimensionsFromHeader(bytes);
    const updated = applyDpiToImageBytes(bytes, fmt, dpi);
    if (dims) {
      return { bytes: updated, width: dims.width, height: dims.height, format: fmt, dpi };
    }
  }

  const decoded = await decodeToCanvas(bytes);
  const oldDpi = Math.max(1, options.oldDpi ?? readImageDpi(bytes) ?? 72);
  const factor = options.resample ? dpi / oldDpi : 1;
  const targetW = Math.max(1, Math.round(decoded.width * factor));
  const targetH = Math.max(1, Math.round(decoded.height * factor));
  const outFmt: ImageFormat = fmt === "jpg" ? "jpg" : "png";
  const resized = await resizeImageExact(bytes, filename, {
    widthPx: targetW,
    heightPx: targetH,
    mode: "stretch",
    format: outFmt,
    dpi,
    quality: 92,
  });
  return resized;
}

export async function createPassportPhoto(
  bytes: Uint8Array,
  filename: string,
  options: {
    widthPx: number;
    heightPx: number;
    dpi: number;
    zoom: number;
    offsetXPercent: number;
    offsetYPercent: number;
    background: string;
    format: "jpg" | "png";
    maxBytes?: number;
  }
): Promise<{ bytes: Uint8Array; width: number; height: number; format: ImageFormat; dpi: number }> {
  const w = Math.max(64, Math.round(options.widthPx));
  const h = Math.max(64, Math.round(options.heightPx));
  const dpi = Math.max(72, Math.min(1200, Math.round(options.dpi)));

  let produced: { bytes: Uint8Array; width: number; height: number; format: ImageFormat };
  if (typeof document !== "undefined") {
    const decoded = await decodeToCanvas(bytes);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.fillStyle = options.background;
    ctx.fillRect(0, 0, w, h);

    const coverScale =
      Math.max(w / decoded.width, h / decoded.height) * Math.max(0.5, options.zoom);
    const drawW = decoded.width * coverScale;
    const drawH = decoded.height * coverScale;
    const dx = (w - drawW) / 2 + (options.offsetXPercent / 100) * w * 0.5;
    const dy = (h - drawH) / 2 + (options.offsetYPercent / 100) * h * 0.5;
    ctx.drawImage(decoded.img, dx, dy, drawW, drawH);

    const raw = await canvasEncode(canvas, options.format, 92);
    produced = {
      bytes: applyDpiToImageBytes(raw, options.format, dpi),
      width: w,
      height: h,
      format: options.format,
    };
  } else {
    produced = await resizeImageExact(bytes, filename, {
      widthPx: w,
      heightPx: h,
      mode: "fill",
      format: options.format,
      dpi,
      quality: 92,
      background: options.background,
    });
  }

  if (options.maxBytes && produced.bytes.byteLength > options.maxBytes) {
    const compressed = await compressImageToTargetSize(
      produced.bytes,
      `passport.${options.format}`,
      {
        maxBytes: options.maxBytes,
        format: options.format,
        background: options.background,
        dpi,
      }
    );
    return {
      bytes: compressed.bytes,
      width: compressed.width,
      height: compressed.height,
      format: compressed.format,
      dpi,
    };
  }

  return { ...produced, dpi };
}

export async function cleanSignatureImage(
  bytes: Uint8Array,
  filename: string,
  options: {
    whitenThreshold: number; // 110..240
    inkContrast: number; // 1.0..3.0
    widthPx?: number;
    heightPx?: number;
    dpi?: number;
    maxBytes?: number;
    format: "jpg" | "png";
  }
): Promise<{ bytes: Uint8Array; width: number; height: number; format: ImageFormat }> {
  if (!hasBrowserCanvas()) {
    return resizeImageExact(bytes, filename, {
      widthPx: options.widthPx ?? 300,
      heightPx: options.heightPx ?? 120,
      mode: "fit",
      format: options.format,
      dpi: options.dpi ?? 300,
      background: "#FFFFFF",
    });
  }

  const decoded = await decodeToCanvas(bytes);
  const w = Math.max(20, Math.round(options.widthPx ?? decoded.width));
  const h = Math.max(20, Math.round(options.heightPx ?? decoded.height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);

  const scale = Math.min(w / decoded.width, h / decoded.height);
  const drawW = decoded.width * scale;
  const drawH = decoded.height * scale;
  ctx.drawImage(decoded.img, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const threshold = Math.max(80, Math.min(245, options.whitenThreshold));
  const contrast = Math.max(1, Math.min(3.5, options.inkContrast));

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum >= threshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else {
      const darkScale = Math.max(0, 1 - contrast * ((threshold - lum) / threshold) * 0.45);
      data[i] = Math.round(r * darkScale);
      data[i + 1] = Math.round(g * darkScale);
      data[i + 2] = Math.round(b * darkScale);
    }
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const raw = await canvasEncode(canvas, options.format, 92);
  let outBytes = applyDpiToImageBytes(raw, options.format, options.dpi ?? 300);

  if (options.maxBytes && outBytes.byteLength > options.maxBytes) {
    const compressed = await compressImageToTargetSize(outBytes, `signature.${options.format}`, {
      maxBytes: options.maxBytes,
      format: options.format,
      background: "#FFFFFF",
      dpi: options.dpi ?? 300,
    });
    outBytes = compressed.bytes;
    return {
      bytes: outBytes,
      width: compressed.width,
      height: compressed.height,
      format: compressed.format,
    };
  }

  return { bytes: outBytes, width: w, height: h, format: options.format };
}

export function computePhotoSheetLayout(options: {
  sheetPreset: "4x6" | "a4";
  photoWidthMm: number;
  photoHeightMm: number;
  dpi: number;
  spacingMm: number;
}): {
  dpi: number;
  sheetW: number;
  sheetH: number;
  photoW: number;
  photoH: number;
  gapPx: number;
  marginPx: number;
  cols: number;
  rows: number;
  countPlaced: number;
} {
  const dpi = Math.max(150, Math.min(600, Math.round(options.dpi)));
  const sheetW =
    options.sheetPreset === "4x6"
      ? convertPhysicalToPixels(6, "in", dpi)
      : convertPhysicalToPixels(210, "mm", dpi);
  const sheetH =
    options.sheetPreset === "4x6"
      ? convertPhysicalToPixels(4, "in", dpi)
      : convertPhysicalToPixels(297, "mm", dpi);

  const photoW = convertPhysicalToPixels(options.photoWidthMm, "mm", dpi);
  const photoH = convertPhysicalToPixels(options.photoHeightMm, "mm", dpi);
  const gapPx = convertPhysicalToPixels(Math.max(1, options.spacingMm), "mm", dpi);
  const marginPx = convertPhysicalToPixels(4, "mm", dpi);

  const cols = Math.max(1, Math.floor((sheetW - marginPx * 2 + gapPx) / (photoW + gapPx)));
  const rows = Math.max(1, Math.floor((sheetH - marginPx * 2 + gapPx) / (photoH + gapPx)));
  return {
    dpi,
    sheetW,
    sheetH,
    photoW,
    photoH,
    gapPx,
    marginPx,
    cols,
    rows,
    countPlaced: cols * rows,
  };
}

export async function buildPhotoSheet(
  bytes: Uint8Array,
  filename: string,
  options: {
    sheetPreset: "4x6" | "a4";
    photoWidthMm: number;
    photoHeightMm: number;
    dpi: number;
    spacingMm: number;
    cutMarks: boolean;
    format: "jpg" | "png";
  }
): Promise<{
  bytes: Uint8Array;
  sheetWidth: number;
  sheetHeight: number;
  countPlaced: number;
  format: "jpg" | "png";
}> {
  const { dpi, sheetW, sheetH, photoW, photoH, gapPx, marginPx, cols, rows } =
    computePhotoSheetLayout(options);

  if (!hasBrowserCanvas()) {
    const fallback = await processImage(bytes, filename, {
      operation: "resize",
      width: sheetW,
      height: sheetH,
      format: options.format,
    });
    return {
      bytes: applyDpiToImageBytes(fallback.bytes, options.format, dpi),
      sheetWidth: sheetW,
      sheetHeight: sheetH,
      countPlaced: cols * rows,
      format: options.format,
    };
  }

  const decoded = await decodeToCanvas(bytes);
  const canvas = document.createElement("canvas");
  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, sheetW, sheetH);

  const gridW = cols * photoW + (cols - 1) * gapPx;
  const gridH = rows * photoH + (rows - 1) * gapPx;
  const startX = Math.max(marginPx, Math.floor((sheetW - gridW) / 2));
  const startY = Math.max(marginPx, Math.floor((sheetH - gridH) / 2));

  const scale = Math.max(photoW / decoded.width, photoH / decoded.height);
  const drawW = decoded.width * scale;
  const drawH = decoded.height * scale;

  let placed = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * (photoW + gapPx);
      const y = startY + r * (photoH + gapPx);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, photoW, photoH);
      ctx.clip();
      ctx.drawImage(decoded.img, x + (photoW - drawW) / 2, y + (photoH - drawH) / 2, drawW, drawH);
      ctx.restore();

      if (options.cutMarks) {
        ctx.strokeStyle = "#C7C7C2";
        ctx.lineWidth = Math.max(1, Math.round(dpi / 150));
        ctx.strokeRect(x, y, photoW, photoH);
      }
      placed++;
    }
  }

  const raw = await canvasEncode(canvas, options.format, 92);
  return {
    bytes: applyDpiToImageBytes(raw, options.format, dpi),
    sheetWidth: sheetW,
    sheetHeight: sheetH,
    countPlaced: placed,
    format: options.format,
  };
}

export async function cleanDocumentScan(
  bytes: Uint8Array,
  filename: string,
  options: {
    mode: "bw" | "grey" | "color";
    brightness: number; // -40..40
    contrast: number; // 1.0..2.5
    rotationDeg: 0 | 90 | 180 | 270;
    format: "png" | "jpg";
  }
): Promise<{ bytes: Uint8Array; width: number; height: number; format: "png" | "jpg" }> {
  if (!hasBrowserCanvas()) {
    const rotated = await processImage(bytes, filename, {
      operation: options.rotationDeg === 0 ? "convert" : "rotate",
      rotateAction:
        options.rotationDeg === 90 ? "cw90" : options.rotationDeg === 180 ? "180" : "ccw90",
      format: options.format,
    });
    return {
      bytes: rotated.bytes,
      width: rotated.width,
      height: rotated.height,
      format: options.format,
    };
  }

  const decoded = await decodeToCanvas(bytes);
  const swap = options.rotationDeg === 90 || options.rotationDeg === 270;
  const w = swap ? decoded.height : decoded.width;
  const h = swap ? decoded.width : decoded.height;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((options.rotationDeg * Math.PI) / 180);
  ctx.drawImage(decoded.img, -decoded.width / 2, -decoded.height / 2);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const brightOffset = options.brightness * 2.2;
  const contrastFactor = options.contrast;

  for (let i = 0; i < data.length; i += 4) {
    let r = (data[i] - 128) * contrastFactor + 128 + brightOffset;
    let g = (data[i + 1] - 128) * contrastFactor + 128 + brightOffset;
    let b = (data[i + 2] - 128) * contrastFactor + 128 + brightOffset;
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (options.mode === "bw") {
      const v = lum >= 145 ? 255 : lum <= 90 ? 18 : Math.round(((lum - 90) / 55) * 237 + 18);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    } else if (options.mode === "grey") {
      const v = lum >= 218 ? 255 : Math.round(lum);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
    } else {
      data[i] = Math.round(r);
      data[i + 1] = Math.round(g);
      data[i + 2] = Math.round(b);
    }
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const raw = await canvasEncode(canvas, options.format, 90);
  return {
    bytes: applyDpiToImageBytes(raw, options.format, 300),
    width: w,
    height: h,
    format: options.format,
  };
}

/**
 * Converts Apple HEIC / HEIF photos locally using native macOS ImageIO (`sips`) in Tauri,
 * or locally bundled `libheif-js` WebAssembly in standalone browser/test mode.
 */
export async function convertHeicImage(
  bytes: Uint8Array,
  _filename: string,
  options: { format?: "jpg" | "png"; quality?: number } = {}
): Promise<{ bytes: Uint8Array; width: number; height: number; format: "jpg" | "png" }> {
  if (bytes.byteLength === 0) {
    throw new Error("That HEIC file is empty.");
  }
  const format = options.format ?? "jpg";
  const quality = Math.max(10, Math.min(100, options.quality ?? 90));

  if (isTauri()) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const res = await invoke<{ bytes: number[]; width: number; height: number; format: string }>(
        "convert_heic_to_image",
        {
          bytes: Array.from(bytes),
          format,
          quality,
        }
      );
      return {
        bytes: new Uint8Array(res.bytes),
        width: res.width,
        height: res.height,
        format: res.format === "png" ? "png" : "jpg",
      };
    } catch (err) {
      // On Windows & Linux, fall back to the locally bundled libheif-js WASM decoder.
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("only enabled on macOS")) {
        throw err;
      }
    }
  }

  const libheifMod = await import("libheif-js/wasm-bundle");
  const libheif = (libheifMod.default ?? libheifMod) as {
    HeifDecoder: new () => {
      decode: (buf: Uint8Array) => Array<{
        get_width: () => number;
        get_height: () => number;
        display: (
          imageData: { data: Uint8ClampedArray; width: number; height: number },
          cb: (out: { data: Uint8ClampedArray } | null) => void
        ) => void;
      }>;
    };
  };
  const decoder = new libheif.HeifDecoder();
  const images = decoder.decode(bytes);
  if (!images || images.length === 0) {
    throw new Error("That file does not look like a valid HEIC photo.");
  }
  const primary = images[0];
  const width = primary.get_width();
  const height = primary.get_height();

  if (!hasBrowserCanvas()) {
    const rgba = new Uint8ClampedArray(width * height * 4);
    await new Promise<void>((resolve, reject) => {
      primary.display({ data: rgba, width, height }, (res) => {
        if (!res) reject(new Error("Could not decode HEIC pixel data."));
        else resolve();
      });
    });
    return { bytes: new Uint8Array(rgba.buffer), width, height, format };
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  const imageData = ctx.createImageData(width, height);
  await new Promise<void>((resolve, reject) => {
    primary.display(imageData, (res) => {
      if (!res) reject(new Error("Could not decode HEIC image data."));
      else resolve();
    });
  });
  ctx.putImageData(imageData, 0, 0);

  const outBytes = await canvasEncode(canvas, format, quality);
  return { bytes: outBytes, width, height, format };
}
