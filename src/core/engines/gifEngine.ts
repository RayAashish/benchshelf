import { isTauri } from "../runtime/env";
import { createZipArchive } from "./zipEngine";

/**
 * Pure TypeScript GIF89a animated encoder using clean 216-color web-safe palette +
 * valid variable-width LZW compression. Used across tests and browser fallback,
 * while desktop builds also support full-palette Rust `image::codecs::gif` encoding.
 */
function buildStandardPalette(): Uint8Array {
  const pal = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        pal[idx * 3] = r * 51;
        pal[idx * 3 + 1] = g * 51;
        pal[idx * 3 + 2] = b * 51;
        idx++;
      }
    }
  }
  while (idx < 256) {
    const gray = Math.round(((idx - 216) / 39) * 255);
    pal[idx * 3] = gray;
    pal[idx * 3 + 1] = gray;
    pal[idx * 3 + 2] = gray;
    idx++;
  }
  return pal;
}

function quantizeToStandardPalette(rgba: Uint8ClampedArray): Uint8Array {
  const n = Math.floor(rgba.length / 4);
  const indices = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    if (rgba[p + 3] < 64) {
      indices[i] = 255;
      continue;
    }
    const r = Math.min(5, Math.round((rgba[p] / 255) * 5));
    const g = Math.min(5, Math.round((rgba[p + 1] / 255) * 5));
    const b = Math.min(5, Math.round((rgba[p + 2] / 255) * 5));
    indices[i] = r * 36 + g * 6 + b;
  }
  return indices;
}

function lzwEncodeGif(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  const bits: number[] = [];

  const pushBits = (code: number, width: number) => {
    for (let i = 0; i < width; i++) {
      bits.push((code >> i) & 1);
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let table = new Map<string, number>();

  const reset = () => {
    table = new Map<string, number>();
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  pushBits(clearCode, codeSize);
  if (indices.length === 0) {
    pushBits(endCode, codeSize);
  } else {
    let prefix = String(indices[0]);
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const nextKey = `${prefix},${k}`;
      if (table.has(nextKey)) {
        prefix = nextKey;
      } else {
        const outCode = prefix.includes(",") ? table.get(prefix)! : Number(prefix);
        pushBits(outCode, codeSize);
        if (nextCode < 4096) {
          table.set(nextKey, nextCode++);
          if (nextCode - 1 === 1 << codeSize && codeSize < 12) {
            codeSize++;
          }
        } else {
          pushBits(clearCode, codeSize);
          reset();
        }
        prefix = String(k);
      }
    }
    const lastCode = prefix.includes(",") ? table.get(prefix)! : Number(prefix);
    pushBits(lastCode, codeSize);
    pushBits(endCode, codeSize);
  }

  const byteCount = Math.ceil(bits.length / 8);
  const compressed = new Uint8Array(byteCount);
  for (let i = 0; i < bits.length; i++) {
    if (bits[i]) compressed[i >> 3] |= 1 << (i & 7);
  }

  // Split into GIF LZW data sub-blocks of at most 255 bytes
  const chunks: number[] = [minCodeSize];
  for (let i = 0; i < compressed.length; i += 255) {
    const slice = compressed.subarray(i, Math.min(compressed.length, i + 255));
    chunks.push(slice.length, ...slice);
  }
  chunks.push(0); // block terminator
  return new Uint8Array(chunks);
}

export function encodeAnimatedGif89a(
  frames: Array<{ rgba: Uint8ClampedArray; width: number; height: number }>,
  delayMs = 200,
  loopForever = true
): Uint8Array {
  if (frames.length === 0) throw new Error("Please add at least one frame to build a GIF.");
  const width = frames[0].width;
  const height = frames[0].height;
  if (width <= 0 || height <= 0 || width > 4096 || height > 4096) {
    throw new Error("Invalid GIF frame dimensions.");
  }

  const palette = buildStandardPalette();
  const delayCs = Math.max(2, Math.round(delayMs / 10));
  const bytes: number[] = [];
  const pushU16 = (v: number) => bytes.push(v & 0xff, (v >> 8) & 0xff);

  // GIF89a header + Logical Screen Descriptor
  bytes.push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61);
  pushU16(width);
  pushU16(height);
  bytes.push(0xf7, 0x00, 0x00); // GCT present (256 colors), 8-bit color
  for (const b of palette) bytes.push(b);

  if (loopForever) {
    // NETSCAPE2.0 looping application extension
    bytes.push(
      0x21,
      0xff,
      0x0b,
      0x4e,
      0x45,
      0x54,
      0x53,
      0x43,
      0x41,
      0x50,
      0x45,
      0x32,
      0x2e,
      0x30,
      0x03,
      0x01,
      0x00,
      0x00,
      0x00
    );
  }

  for (const frame of frames) {
    if (frame.width !== width || frame.height !== height) {
      throw new Error("All GIF frames must share the same width and height.");
    }
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    pushU16(delayCs);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    bytes.push(0x00);

    const indexed = quantizeToStandardPalette(frame.rgba);
    const lzw = lzwEncodeGif(indexed, 8);
    for (const b of lzw) bytes.push(b);
  }

  bytes.push(0x3b); // Trailer
  return new Uint8Array(bytes);
}

export async function createAnimatedGif(
  images: Array<{ bytes: Uint8Array; name: string }>,
  delayMs = 200
): Promise<{ bytes: Uint8Array; frameCount: number; width: number; height: number }> {
  if (images.length === 0) throw new Error("Please select one or more images to turn into a GIF.");

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{
      bytes: number[];
      frameCount: number;
      width: number;
      height: number;
    }>("create_gif_from_images", {
      req: {
        images: images.map((im) => Array.from(im.bytes)),
        delayMs,
      },
    });
    return {
      bytes: new Uint8Array(res.bytes),
      frameCount: res.frameCount,
      width: res.width,
      height: res.height,
    };
  }

  const { decodeImageBytesToRgba } = await import("./imageEffectsEngine");
  const { combineImagesRgba } = await import("./imageEffectsEngine");
  const decoded = await Promise.all(images.map((im) => decodeImageBytesToRgba(im.bytes, im.name)));
  const targetW = decoded[0].width;
  const targetH = decoded[0].height;
  const normalized = decoded.map((d) => {
    if (d.width === targetW && d.height === targetH) return d;
    const fitted = combineImagesRgba(
      [{ rgba: d.rgba, width: d.width, height: d.height }],
      "horizontal"
    );
    void fitted;
    // Scale to match first frame dimensions cleanly
    const out = new Uint8ClampedArray(targetW * targetH * 4);
    for (let y = 0; y < targetH; y++) {
      const sy = Math.min(d.height - 1, Math.floor((y * d.height) / targetH));
      for (let x = 0; x < targetW; x++) {
        const sx = Math.min(d.width - 1, Math.floor((x * d.width) / targetW));
        const s = (sy * d.width + sx) * 4;
        const p = (y * targetW + x) * 4;
        out[p] = d.rgba[s];
        out[p + 1] = d.rgba[s + 1];
        out[p + 2] = d.rgba[s + 2];
        out[p + 3] = d.rgba[s + 3];
      }
    }
    return { rgba: out, width: targetW, height: targetH };
  });

  const gifBytes = encodeAnimatedGif89a(normalized, delayMs, true);
  return { bytes: gifBytes, frameCount: normalized.length, width: targetW, height: targetH };
}

export interface GifFrameItem {
  index: number;
  pngBytes: Uint8Array;
  width: number;
  height: number;
}

export async function extractGifFrames(gifBytes: Uint8Array): Promise<GifFrameItem[]> {
  if (
    gifBytes.byteLength < 10 ||
    gifBytes[0] !== 0x47 ||
    gifBytes[1] !== 0x49 ||
    gifBytes[2] !== 0x46
  ) {
    throw new Error("That file does not look like a GIF image.");
  }

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const frames = await invoke<
      Array<{ index: number; bytes: number[]; width: number; height: number }>
    >("extract_gif_frames", { bytes: Array.from(gifBytes) });
    return frames.map((f) => ({
      index: f.index,
      pngBytes: new Uint8Array(f.bytes),
      width: f.width,
      height: f.height,
    }));
  }

  const { decodeImageBytesToRgba, encodeRgbaToImageBytes } = await import("./imageEffectsEngine");
  const decoded = await decodeImageBytesToRgba(gifBytes, "animation.gif");
  const pngBytes = await encodeRgbaToImageBytes(decoded.rgba, decoded.width, decoded.height, "png");
  return [{ index: 1, pngBytes, width: decoded.width, height: decoded.height }];
}

export async function packageGifFramesZip(
  frames: GifFrameItem[],
  stem = "gif"
): Promise<Uint8Array> {
  return createZipArchive(
    frames.map((f) => ({
      name: `${stem}-frame-${String(f.index).padStart(3, "0")}.png`,
      bytes: f.pngBytes,
    })),
    "balanced"
  );
}
