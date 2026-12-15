import { isTauri } from "../runtime/env";
import { readImageDimensionsFromHeader, readImageDpi } from "./formImageEngine";
import { detectImageFormat, FORMAT_TO_MIME, processImage, type ImageFormat } from "./imageEngine";
import { detectMetadataPresence } from "./securityEngine";

export type ColorBlindnessType = "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

export type PixelFilterSpec =
  | { kind: "grayscale" }
  | { kind: "sepia"; strength?: number }
  | { kind: "invert" }
  | { kind: "posterize"; levels?: number }
  | { kind: "solarize"; threshold?: number }
  | { kind: "threshold"; threshold?: number }
  | { kind: "gamma"; gamma?: number }
  | { kind: "hue-shift"; degrees?: number }
  | { kind: "colorize"; hex: string; strength?: number }
  | { kind: "duotone"; shadowHex: string; highlightHex: string }
  | { kind: "vignette"; strength?: number; radius?: number }
  | { kind: "film-grain"; amount?: number; seed?: number }
  | { kind: "halftone"; dotSize?: number }
  | { kind: "pixelate"; blockSize?: number }
  | { kind: "pixel-art"; pixelSize?: number; paletteLevels?: number }
  | { kind: "blur"; radius?: number }
  | { kind: "sharpen"; amount?: number }
  | { kind: "edge-detection" }
  | { kind: "emboss" }
  | { kind: "sketch" }
  | { kind: "green-screen"; keyHex?: string; tolerance?: number; feather?: number }
  | { kind: "remove-white"; threshold?: number; feather?: number }
  | { kind: "color-blindness"; simulation: ColorBlindnessType }
  | {
      kind: "multi";
      brightness?: number; // -100..100
      contrast?: number; // 0.3..2.5
      saturation?: number; // 0..2.5
      warmth?: number; // -60..60
      hueDeg?: number;
      blur?: number;
      vignette?: number;
    };

export function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${c(r)}${c(g)}${c(b)}`;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rotateHueRgb(r: number, g: number, b: number, deg: number): [number, number, number] {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const lumR = 0.213;
  const lumG = 0.715;
  const lumB = 0.072;
  const m00 = lumR + cos * (1 - lumR) + sin * -lumR;
  const m01 = lumG + cos * -lumG + sin * -lumG;
  const m02 = lumB + cos * -lumB + sin * (1 - lumB);
  const m10 = lumR + cos * -lumR + sin * 0.143;
  const m11 = lumG + cos * (1 - lumG) + sin * 0.14;
  const m12 = lumB + cos * -lumB + sin * -0.283;
  const m20 = lumR + cos * -lumR + sin * -(1 - lumR);
  const m21 = lumG + cos * -lumG + sin * lumG;
  const m22 = lumB + cos * (1 - lumB) + sin * lumB;
  return [
    clampByte(r * m00 + g * m01 + b * m02),
    clampByte(r * m10 + g * m11 + b * m12),
    clampByte(r * m20 + g * m21 + b * m22),
  ];
}

function boxBlurRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number
): Uint8ClampedArray {
  const r = Math.max(1, Math.min(24, Math.round(radius)));
  const temp = new Uint8ClampedArray(src.length);
  const out = new Uint8ClampedArray(src.length);
  const windowSize = r * 2 + 1;

  for (let y = 0; y < height; y++) {
    const rowOff = y * width * 4;
    for (let x = 0; x < width; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sa = 0;
      for (let kx = -r; kx <= r; kx++) {
        const sx = Math.max(0, Math.min(width - 1, x + kx));
        const idx = rowOff + sx * 4;
        sr += src[idx];
        sg += src[idx + 1];
        sb += src[idx + 2];
        sa += src[idx + 3];
      }
      const d = rowOff + x * 4;
      temp[d] = Math.round(sr / windowSize);
      temp[d + 1] = Math.round(sg / windowSize);
      temp[d + 2] = Math.round(sb / windowSize);
      temp[d + 3] = Math.round(sa / windowSize);
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sa = 0;
      for (let ky = -r; ky <= r; ky++) {
        const sy = Math.max(0, Math.min(height - 1, y + ky));
        const idx = (sy * width + x) * 4;
        sr += temp[idx];
        sg += temp[idx + 1];
        sb += temp[idx + 2];
        sa += temp[idx + 3];
      }
      const d = (y * width + x) * 4;
      out[d] = Math.round(sr / windowSize);
      out[d + 1] = Math.round(sg / windowSize);
      out[d + 2] = Math.round(sb / windowSize);
      out[d + 3] = Math.round(sa / windowSize);
    }
  }
  return out;
}

function convolve3x3(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  kernel: readonly number[],
  bias = 0
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rr = bias;
      let gg = bias;
      let bb = bias;
      let ki = 0;
      for (let ky = -1; ky <= 1; ky++) {
        const sy = Math.max(0, Math.min(height - 1, y + ky));
        for (let kx = -1; kx <= 1; kx++) {
          const sx = Math.max(0, Math.min(width - 1, x + kx));
          const w = kernel[ki++];
          const idx = (sy * width + sx) * 4;
          rr += src[idx] * w;
          gg += src[idx + 1] * w;
          bb += src[idx + 2] * w;
        }
      }
      const d = (y * width + x) * 4;
      out[d] = clampByte(rr);
      out[d + 1] = clampByte(gg);
      out[d + 2] = clampByte(bb);
      out[d + 3] = src[d + 3];
    }
  }
  return out;
}

const COLOR_BLIND_MATRICES: Record<ColorBlindnessType, readonly number[]> = {
  protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
  deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
  tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
  achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114],
};

/**
 * Pure RGBA pixel filter engine (shared across all visual effect, tone, and simulation tools).
 */
export function applyPixelFilterToRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  spec: PixelFilterSpec
): Uint8ClampedArray {
  if (width <= 0 || height <= 0 || src.length < width * height * 4) {
    throw new Error("Invalid RGBA image dimensions.");
  }

  if (spec.kind === "blur") {
    return boxBlurRgba(src, width, height, spec.radius ?? 4);
  }

  if (spec.kind === "sharpen") {
    const a = Math.max(0.2, Math.min(3, spec.amount ?? 1));
    return convolve3x3(src, width, height, [0, -a, 0, -a, 1 + 4 * a, -a, 0, -a, 0]);
  }

  if (spec.kind === "emboss") {
    return convolve3x3(src, width, height, [-2, -1, 0, -1, 1, 1, 0, 1, 2], 128);
  }

  if (spec.kind === "edge-detection") {
    const out = new Uint8ClampedArray(src.length);
    const luma = new Float32Array(width * height);
    for (let i = 0; i < width * height; i++) {
      const p = i * 4;
      luma[i] = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
    }
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const at = (dx: number, dy: number) =>
          luma[
            Math.max(0, Math.min(height - 1, y + dy)) * width +
              Math.max(0, Math.min(width - 1, x + dx))
          ];
        const gx = -at(-1, -1) + at(1, -1) - 2 * at(-1, 0) + 2 * at(1, 0) - at(-1, 1) + at(1, 1);
        const gy = -at(-1, -1) - 2 * at(0, -1) - at(1, -1) + at(-1, 1) + 2 * at(0, 1) + at(1, 1);
        const mag = clampByte(Math.sqrt(gx * gx + gy * gy));
        const d = (y * width + x) * 4;
        out[d] = mag;
        out[d + 1] = mag;
        out[d + 2] = mag;
        out[d + 3] = src[d + 3];
      }
    }
    return out;
  }

  if (spec.kind === "sketch") {
    const gray = applyPixelFilterToRgba(src, width, height, { kind: "grayscale" });
    const inv = applyPixelFilterToRgba(gray, width, height, { kind: "invert" });
    const blurred = boxBlurRgba(inv, width, height, 6);
    const out = new Uint8ClampedArray(src.length);
    for (let i = 0; i < src.length; i += 4) {
      const base = gray[i];
      const blend = blurred[i];
      const dodge = blend >= 255 ? 255 : Math.min(255, Math.round((base * 255) / (255 - blend)));
      out[i] = dodge;
      out[i + 1] = dodge;
      out[i + 2] = dodge;
      out[i + 3] = src[i + 3];
    }
    return out;
  }

  if (spec.kind === "pixelate" || spec.kind === "pixel-art") {
    const block = Math.max(
      2,
      Math.min(
        64,
        Math.round(spec.kind === "pixelate" ? (spec.blockSize ?? 10) : (spec.pixelSize ?? 8))
      )
    );
    const levels =
      spec.kind === "pixel-art" ? Math.max(2, Math.min(16, spec.paletteLevels ?? 6)) : 0;
    const step = levels > 1 ? 255 / (levels - 1) : 1;
    const out = new Uint8ClampedArray(src.length);

    for (let by = 0; by < height; by += block) {
      for (let bx = 0; bx < width; bx += block) {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let sa = 0;
        let count = 0;
        const maxY = Math.min(height, by + block);
        const maxX = Math.min(width, bx + block);
        for (let y = by; y < maxY; y++) {
          for (let x = bx; x < maxX; x++) {
            const idx = (y * width + x) * 4;
            sr += src[idx];
            sg += src[idx + 1];
            sb += src[idx + 2];
            sa += src[idx + 3];
            count++;
          }
        }
        let ar = Math.round(sr / count);
        let ag = Math.round(sg / count);
        let ab = Math.round(sb / count);
        if (levels > 1) {
          ar = clampByte(Math.round(ar / step) * step);
          ag = clampByte(Math.round(ag / step) * step);
          ab = clampByte(Math.round(ab / step) * step);
        }
        const aa = Math.round(sa / count);
        for (let y = by; y < maxY; y++) {
          for (let x = bx; x < maxX; x++) {
            const idx = (y * width + x) * 4;
            out[idx] = ar;
            out[idx + 1] = ag;
            out[idx + 2] = ab;
            out[idx + 3] = aa;
          }
        }
      }
    }
    return out;
  }

  if (spec.kind === "halftone") {
    const cell = Math.max(3, Math.min(20, Math.round(spec.dotSize ?? 6)));
    const out = new Uint8ClampedArray(src.length);
    for (let cy = 0; cy < height; cy += cell) {
      for (let cx = 0; cx < width; cx += cell) {
        let lumSum = 0;
        let count = 0;
        const maxY = Math.min(height, cy + cell);
        const maxX = Math.min(width, cx + cell);
        for (let y = cy; y < maxY; y++) {
          for (let x = cx; x < maxX; x++) {
            const idx = (y * width + x) * 4;
            lumSum += 0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2];
            count++;
          }
        }
        const avgDarkness = 1 - lumSum / count / 255;
        const maxR = cell * 0.55 * Math.sqrt(Math.max(0, avgDarkness));
        const midX = cx + (maxX - cx) / 2;
        const midY = cy + (maxY - cy) / 2;
        for (let y = cy; y < maxY; y++) {
          for (let x = cx; x < maxX; x++) {
            const d = Math.hypot(x + 0.5 - midX, y + 0.5 - midY);
            const v = d <= maxR ? 20 : 250;
            const idx = (y * width + x) * 4;
            out[idx] = v;
            out[idx + 1] = v;
            out[idx + 2] = v;
            out[idx + 3] = src[idx + 3];
          }
        }
      }
    }
    return out;
  }

  const working =
    spec.kind === "multi" && (spec.blur ?? 0) > 0
      ? boxBlurRgba(src, width, height, spec.blur ?? 0)
      : src;

  const out = new Uint8ClampedArray(working.length);
  const tintRgb = spec.kind === "colorize" ? parseHexRgb(spec.hex) : null;
  const duoShadow = spec.kind === "duotone" ? parseHexRgb(spec.shadowHex) : null;
  const duoHigh = spec.kind === "duotone" ? parseHexRgb(spec.highlightHex) : null;
  const keyRgb = spec.kind === "green-screen" ? parseHexRgb(spec.keyHex ?? "#00B140") : null;
  const gammaVal = spec.kind === "gamma" ? Math.max(0.2, Math.min(3.5, spec.gamma ?? 1)) : 1;
  let prng = (spec.kind === "film-grain" ? (spec.seed ?? 1337) : 1337) >>> 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      let r = working[i];
      let g = working[i + 1];
      let b = working[i + 2];
      let a = working[i + 3];

      switch (spec.kind) {
        case "grayscale": {
          const l = clampByte(0.2126 * r + 0.7152 * g + 0.0722 * b);
          r = l;
          g = l;
          b = l;
          break;
        }
        case "sepia": {
          const s = Math.max(0, Math.min(1, spec.strength ?? 1));
          const sr = 0.393 * r + 0.769 * g + 0.189 * b;
          const sg = 0.349 * r + 0.686 * g + 0.168 * b;
          const sb = 0.272 * r + 0.534 * g + 0.131 * b;
          r = clampByte(r * (1 - s) + sr * s);
          g = clampByte(g * (1 - s) + sg * s);
          b = clampByte(b * (1 - s) + sb * s);
          break;
        }
        case "invert": {
          r = 255 - r;
          g = 255 - g;
          b = 255 - b;
          break;
        }
        case "posterize": {
          const lv = Math.max(2, Math.min(16, Math.round(spec.levels ?? 4)));
          const step = 255 / (lv - 1);
          r = clampByte(Math.round(r / step) * step);
          g = clampByte(Math.round(g / step) * step);
          b = clampByte(Math.round(b / step) * step);
          break;
        }
        case "solarize": {
          const th = Math.max(0, Math.min(255, spec.threshold ?? 128));
          r = r >= th ? 255 - r : r;
          g = g >= th ? 255 - g : g;
          b = b >= th ? 255 - b : b;
          break;
        }
        case "threshold": {
          const th = Math.max(0, Math.min(255, spec.threshold ?? 128));
          const l = 0.299 * r + 0.587 * g + 0.114 * b;
          const v = l >= th ? 255 : 0;
          r = v;
          g = v;
          b = v;
          break;
        }
        case "gamma": {
          const invG = 1 / gammaVal;
          r = clampByte(255 * Math.pow(r / 255, invG));
          g = clampByte(255 * Math.pow(g / 255, invG));
          b = clampByte(255 * Math.pow(b / 255, invG));
          break;
        }
        case "hue-shift": {
          [r, g, b] = rotateHueRgb(r, g, b, spec.degrees ?? 90);
          break;
        }
        case "colorize": {
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const str = Math.max(0, Math.min(1, spec.strength ?? 0.85));
          const tr = tintRgb!.r * lum;
          const tg = tintRgb!.g * lum;
          const tb = tintRgb!.b * lum;
          r = clampByte(r * (1 - str) + tr * str);
          g = clampByte(g * (1 - str) + tg * str);
          b = clampByte(b * (1 - str) + tb * str);
          break;
        }
        case "duotone": {
          const t = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          r = clampByte(duoShadow!.r * (1 - t) + duoHigh!.r * t);
          g = clampByte(duoShadow!.g * (1 - t) + duoHigh!.g * t);
          b = clampByte(duoShadow!.b * (1 - t) + duoHigh!.b * t);
          break;
        }
        case "vignette": {
          const nx = (x / Math.max(1, width - 1) - 0.5) * 2;
          const ny = (y / Math.max(1, height - 1) - 0.5) * 2;
          const dist = Math.sqrt(nx * nx + ny * ny) / Math.SQRT2;
          const rad = Math.max(0.15, Math.min(0.95, spec.radius ?? 0.45));
          const str = Math.max(0, Math.min(1, spec.strength ?? 0.65));
          const factor = dist <= rad ? 1 : Math.max(0, 1 - ((dist - rad) / (1 - rad)) * str);
          r = clampByte(r * factor);
          g = clampByte(g * factor);
          b = clampByte(b * factor);
          break;
        }
        case "film-grain": {
          const amt = Math.max(0, Math.min(80, spec.amount ?? 24));
          prng = (1664525 * prng + 1013904223) >>> 0;
          const noise = (prng / 0xffffffff - 0.5) * 2 * amt;
          r = clampByte(r + noise);
          g = clampByte(g + noise);
          b = clampByte(b + noise);
          break;
        }
        case "green-screen": {
          const tol = Math.max(10, Math.min(200, spec.tolerance ?? 95));
          const feather = Math.max(1, spec.feather ?? 25);
          const dist = Math.hypot(r - keyRgb!.r, g - keyRgb!.g, b - keyRgb!.b);
          if (dist < tol) {
            a = 0;
          } else if (dist < tol + feather) {
            a = clampByte(a * ((dist - tol) / feather));
          }
          break;
        }
        case "remove-white": {
          const th = Math.max(150, Math.min(254, spec.threshold ?? 232));
          const feather = Math.max(1, spec.feather ?? 20);
          const minCh = Math.min(r, g, b);
          const maxCh = Math.max(r, g, b);
          const saturation = maxCh - minCh;
          if (minCh >= th && saturation < 38) {
            a = 0;
          } else if (minCh >= th - feather && saturation < 45) {
            const ratio = 1 - (minCh - (th - feather)) / feather;
            a = clampByte(a * Math.max(0, Math.min(1, ratio)));
          }
          break;
        }
        case "color-blindness": {
          const m = COLOR_BLIND_MATRICES[spec.simulation];
          const nr = r * m[0] + g * m[1] + b * m[2];
          const ng = r * m[3] + g * m[4] + b * m[5];
          const nb = r * m[6] + g * m[7] + b * m[8];
          r = clampByte(nr);
          g = clampByte(ng);
          b = clampByte(nb);
          break;
        }
        case "multi": {
          const bright = (spec.brightness ?? 0) * 1.8;
          const cont = spec.contrast ?? 1;
          const sat = spec.saturation ?? 1;
          const warm = (spec.warmth ?? 0) * 0.8;
          r = (r - 128) * cont + 128 + bright + warm;
          g = (g - 128) * cont + 128 + bright;
          b = (b - 128) * cont + 128 + bright - warm;
          const l = 0.299 * r + 0.587 * g + 0.114 * b;
          r = l + (r - l) * sat;
          g = l + (g - l) * sat;
          b = l + (b - l) * sat;
          [r, g, b] = rotateHueRgb(clampByte(r), clampByte(g), clampByte(b), spec.hueDeg ?? 0);
          if ((spec.vignette ?? 0) > 0) {
            const nx = (x / Math.max(1, width - 1) - 0.5) * 2;
            const ny = (y / Math.max(1, height - 1) - 0.5) * 2;
            const dist = Math.sqrt(nx * nx + ny * ny) / Math.SQRT2;
            const f =
              dist <= 0.45 ? 1 : Math.max(0, 1 - ((dist - 0.45) / 0.55) * (spec.vignette ?? 0));
            r *= f;
            g *= f;
            b *= f;
          }
          r = clampByte(r);
          g = clampByte(g);
          b = clampByte(b);
          break;
        }
      }

      out[i] = r;
      out[i + 1] = g;
      out[i + 2] = b;
      out[i + 3] = a;
    }
  }
  return out;
}

export interface PaletteSwatch {
  hex: string;
  percent: number;
  r: number;
  g: number;
  b: number;
}

/** Extracts dominant quantized color palette from RGBA buffer cleanly. */
export function extractDominantPaletteFromRgba(
  rgba: Uint8ClampedArray,
  colorCount = 6
): PaletteSwatch[] {
  if (rgba.length < 4) throw new Error("Image pixel data is empty.");
  const buckets = new Map<string, { count: number; rSum: number; gSum: number; bSum: number }>();
  const stride = Math.max(1, Math.floor(rgba.length / 4 / 20000));
  let total = 0;

  for (let i = 0; i < rgba.length; i += 4 * stride) {
    if (rgba[i + 3] < 20) continue;
    const qr = rgba[i] & 0xe0;
    const qg = rgba[i + 1] & 0xe0;
    const qb = rgba[i + 2] & 0xe0;
    const key = `${qr},${qg},${qb}`;
    const entry = buckets.get(key) ?? { count: 0, rSum: 0, gSum: 0, bSum: 0 };
    entry.count++;
    entry.rSum += rgba[i];
    entry.gSum += rgba[i + 1];
    entry.bSum += rgba[i + 2];
    buckets.set(key, entry);
    total++;
  }

  if (total === 0) return [{ hex: "#000000", percent: 100, r: 0, g: 0, b: 0 }];

  return [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, Math.max(1, Math.min(16, colorCount)))
    .map((b) => {
      const r = Math.round(b.rSum / b.count);
      const g = Math.round(b.gSum / b.count);
      const bl = Math.round(b.bSum / b.count);
      return {
        hex: rgbToHex(r, g, bl),
        percent: Math.round((b.count / total) * 100),
        r,
        g,
        b: bl,
      };
    });
}

/** Converts RGBA pixels to ASCII art using configurable column width and character ramp. */
export function rgbaToAsciiArt(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  cols = 80,
  invertRamp = false
): string {
  if (width <= 0 || height <= 0 || rgba.length < width * height * 4) {
    throw new Error("Invalid image size for ASCII conversion.");
  }
  const ramp = invertRamp ? " .:-=+*#%@" : "@%#*+=-:. ";
  const targetCols = Math.max(16, Math.min(200, Math.round(cols)));
  const cellW = width / targetCols;
  const cellH = cellW * 2;
  const rows = Math.max(4, Math.round(height / cellH));
  const lines: string[] = [];

  for (let r = 0; r < rows; r++) {
    let line = "";
    const py = Math.min(height - 1, Math.floor((r + 0.5) * (height / rows)));
    for (let c = 0; c < targetCols; c++) {
      const px = Math.min(width - 1, Math.floor((c + 0.5) * (width / targetCols)));
      const idx = (py * width + px) * 4;
      const lum = (0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]) / 255;
      const chIdx = Math.min(ramp.length - 1, Math.max(0, Math.floor(lum * (ramp.length - 1))));
      line += ramp[chIdx];
    }
    lines.push(line);
  }
  return lines.join("\n");
}

/** Circular or rounded-corner alpha mask over RGBA pixel data. */
export function maskRoundedOrCircleRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  mode: "circle" | "rounded",
  radiusPx = 24
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src);
  const cx = width / 2;
  const cy = height / 2;
  const circleR = Math.min(width, height) / 2;
  const r = Math.max(0, Math.min(Math.min(width, height) / 2, radiusPx));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let alphaScale = 1;

      if (mode === "circle") {
        const dist = Math.hypot(px - cx, py - cy);
        if (dist > circleR) alphaScale = 0;
        else if (dist > circleR - 1.2) alphaScale = Math.max(0, (circleR - dist) / 1.2);
      } else if (r > 0) {
        const qx = Math.abs(px - cx) - (cx - r);
        const qy = Math.abs(py - cy) - (cy - r);
        if (qx > 0 && qy > 0) {
          const dist = Math.hypot(qx, qy);
          if (dist > r) alphaScale = 0;
          else if (dist > r - 1.2) alphaScale = Math.max(0, (r - dist) / 1.2);
        }
      }

      const idx = (y * width + x) * 4 + 3;
      out[idx] = clampByte(out[idx] * alphaScale);
    }
  }
  return out;
}

/** Adds solid-colored border padding around an RGBA buffer. */
export function addBorderRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  borderPx: number,
  colorHex: string
): { rgba: Uint8ClampedArray; width: number; height: number } {
  const pad = Math.max(1, Math.min(500, Math.round(borderPx)));
  const nw = width + pad * 2;
  const nh = height + pad * 2;
  const rgb = parseHexRgb(colorHex);
  const out = new Uint8ClampedArray(nw * nh * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = rgb.r;
    out[i + 1] = rgb.g;
    out[i + 2] = rgb.b;
    out[i + 3] = 255;
  }
  for (let y = 0; y < height; y++) {
    const srcOff = y * width * 4;
    const dstOff = ((y + pad) * nw + pad) * 4;
    out.set(src.subarray(srcOff, srcOff + width * 4), dstOff);
  }
  return { rgba: out, width: nw, height: nh };
}

/** Slices RGBA buffer into cols × rows sub-tiles. */
export function splitRgbaGrid(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  cols: number,
  rows: number
): Array<{ rgba: Uint8ClampedArray; width: number; height: number; col: number; row: number }> {
  const c = Math.max(1, Math.min(12, Math.round(cols)));
  const r = Math.max(1, Math.min(12, Math.round(rows)));
  const tiles: Array<{
    rgba: Uint8ClampedArray;
    width: number;
    height: number;
    col: number;
    row: number;
  }> = [];

  for (let row = 0; row < r; row++) {
    const y0 = Math.floor((row * height) / r);
    const y1 = Math.floor(((row + 1) * height) / r);
    const th = Math.max(1, y1 - y0);
    for (let col = 0; col < c; col++) {
      const x0 = Math.floor((col * width) / c);
      const x1 = Math.floor(((col + 1) * width) / c);
      const tw = Math.max(1, x1 - x0);
      const buf = new Uint8ClampedArray(tw * th * 4);
      for (let ty = 0; ty < th; ty++) {
        const srcOff = ((y0 + ty) * width + x0) * 4;
        buf.set(src.subarray(srcOff, srcOff + tw * 4), ty * tw * 4);
      }
      tiles.push({ rgba: buf, width: tw, height: th, col, row });
    }
  }
  return tiles;
}

/** Extracts ink-only tightly cropped signature with transparent alpha background. */
export function extractSignatureInkRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  threshold = 175
): { rgba: Uint8ClampedArray; width: number; height: number } {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const lum = 0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2];
      if (lum < threshold && src[idx + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error("No dark signature strokes detected at this threshold.");
  }

  const pad = 8;
  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const x1 = Math.min(width - 1, maxX + pad);
  const y1 = Math.min(height - 1, maxY + pad);
  const ow = x1 - x0 + 1;
  const oh = y1 - y0 + 1;
  const out = new Uint8ClampedArray(ow * oh * 4);

  for (let y = 0; y < oh; y++) {
    for (let x = 0; x < ow; x++) {
      const s = ((y0 + y) * width + (x0 + x)) * 4;
      const d = (y * ow + x) * 4;
      const lum = 0.299 * src[s] + 0.587 * src[s + 1] + 0.114 * src[s + 2];
      if (lum >= threshold) {
        out[d] = 0;
        out[d + 1] = 0;
        out[d + 2] = 0;
        out[d + 3] = 0;
      } else {
        const darkness = Math.min(1, (threshold - lum) / Math.max(1, threshold * 0.65));
        out[d] = clampByte(src[s] * 0.5);
        out[d + 1] = clampByte(src[s + 1] * 0.5);
        out[d + 2] = clampByte(src[s + 2] * 0.5);
        out[d + 3] = clampByte(255 * darkness);
      }
    }
  }
  return { rgba: out, width: ow, height: oh };
}

/** Redacts rectangular boxes in RGBA buffer cleanly using solid bar or pixelation. */
export function redactBoxesInRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  boxes: Array<{ x: number; y: number; width: number; height: number }>,
  mode: "solid" | "pixelate" = "solid",
  fillHex = "#111111"
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src);
  const fill = parseHexRgb(fillHex);

  for (const box of boxes) {
    const x0 = Math.max(0, Math.floor(box.x));
    const y0 = Math.max(0, Math.floor(box.y));
    const x1 = Math.min(width, Math.ceil(box.x + box.width));
    const y1 = Math.min(height, Math.ceil(box.y + box.height));
    if (x1 <= x0 || y1 <= y0) continue;

    if (mode === "solid") {
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * width + x) * 4;
          out[i] = fill.r;
          out[i + 1] = fill.g;
          out[i + 2] = fill.b;
          out[i + 3] = 255;
        }
      }
    } else {
      const bSize = 10;
      for (let by = y0; by < y1; by += bSize) {
        for (let bx = x0; bx < x1; bx += bSize) {
          const sx = Math.min(width - 1, bx);
          const sy = Math.min(height - 1, by);
          const sIdx = (sy * width + sx) * 4;
          for (let y = by; y < Math.min(y1, by + bSize); y++) {
            for (let x = bx; x < Math.min(x1, bx + bSize); x++) {
              const d = (y * width + x) * 4;
              out[d] = out[sIdx];
              out[d + 1] = out[sIdx + 1];
              out[d + 2] = out[sIdx + 2];
            }
          }
        }
      }
    }
  }
  return out;
}

/** Procedural offline RGBA generators (solid gradient, mesh gradient, geometric pattern, film noise). */
export function generateProceduralRgba(
  kind: "solid" | "gradient" | "mesh" | "pattern" | "noise",
  width: number,
  height: number,
  options: {
    colorA?: string;
    colorB?: string;
    colorC?: string;
    patternType?: "dots" | "grid" | "stripes" | "checker";
    scale?: number;
    noiseAmount?: number;
  } = {}
): Uint8ClampedArray {
  const w = Math.max(16, Math.min(4096, Math.round(width)));
  const h = Math.max(16, Math.min(4096, Math.round(height)));
  const out = new Uint8ClampedArray(w * h * 4);
  const c1 = parseHexRgb(options.colorA ?? "#2F5BEA");
  const c2 = parseHexRgb(options.colorB ?? "#8B5CF6");
  const c3 = parseHexRgb(options.colorC ?? "#10B981");
  const scale = Math.max(8, Math.round(options.scale ?? 32));
  let prng = 424242;

  for (let y = 0; y < h; y++) {
    const ny = y / Math.max(1, h - 1);
    for (let x = 0; x < w; x++) {
      const nx = x / Math.max(1, w - 1);
      const i = (y * w + x) * 4;
      let r = c1.r;
      let g = c1.g;
      let b = c1.b;

      if (kind === "gradient") {
        const t = (nx + ny) / 2;
        r = c1.r * (1 - t) + c2.r * t;
        g = c1.g * (1 - t) + c2.g * t;
        b = c1.b * (1 - t) + c2.b * t;
      } else if (kind === "mesh") {
        const w1 = Math.max(0.01, 1 - Math.hypot(nx - 0.2, ny - 0.2));
        const w2 = Math.max(0.01, 1 - Math.hypot(nx - 0.85, ny - 0.3));
        const w3 = Math.max(0.01, 1 - Math.hypot(nx - 0.5, ny - 0.85));
        const sum = w1 + w2 + w3;
        r = (c1.r * w1 + c2.r * w2 + c3.r * w3) / sum;
        g = (c1.g * w1 + c2.g * w2 + c3.g * w3) / sum;
        b = (c1.b * w1 + c2.b * w2 + c3.b * w3) / sum;
      } else if (kind === "pattern") {
        const pType = options.patternType ?? "checker";
        let active = false;
        if (pType === "checker") {
          active = (Math.floor(x / scale) + Math.floor(y / scale)) % 2 === 0;
        } else if (pType === "stripes") {
          active = Math.floor((x + y) / scale) % 2 === 0;
        } else if (pType === "grid") {
          active = x % scale < 2 || y % scale < 2;
        } else {
          const dx = (x % scale) - scale / 2;
          const dy = (y % scale) - scale / 2;
          active = Math.hypot(dx, dy) < scale * 0.25;
        }
        r = active ? c2.r : c1.r;
        g = active ? c2.g : c1.g;
        b = active ? c2.b : c1.b;
      } else if (kind === "noise") {
        prng = (1664525 * prng + 1013904223) >>> 0;
        const delta = (prng / 0xffffffff - 0.5) * 2 * (options.noiseAmount ?? 40);
        r = c1.r + delta;
        g = c1.g + delta;
        b = c1.b + delta;
      }

      out[i] = clampByte(r);
      out[i + 1] = clampByte(g);
      out[i + 2] = clampByte(b);
      out[i + 3] = 255;
    }
  }
  return out;
}

/** Combines multiple decoded RGBA images horizontally, vertically, or in a contact-sheet/sprite grid. */
export function combineImagesRgba(
  items: Array<{ rgba: Uint8ClampedArray; width: number; height: number; name?: string }>,
  layout: "horizontal" | "vertical" | "grid",
  options: { gapPx?: number; cols?: number; backgroundHex?: string } = {}
): {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  rects: Array<{ name: string; x: number; y: number; width: number; height: number }>;
} {
  if (items.length === 0) throw new Error("Please select at least one image.");
  const gap = Math.max(0, Math.min(200, Math.round(options.gapPx ?? 0)));
  const bg = parseHexRgb(options.backgroundHex ?? "#FFFFFF");
  const rects: Array<{ name: string; x: number; y: number; width: number; height: number }> = [];

  let totalW = 0;
  let totalH = 0;

  if (layout === "horizontal") {
    let cursorX = 0;
    totalH = Math.max(...items.map((i) => i.height));
    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      const y = Math.floor((totalH - it.height) / 2);
      rects.push({
        name: it.name ?? `item-${idx + 1}`,
        x: cursorX,
        y,
        width: it.width,
        height: it.height,
      });
      cursorX += it.width + (idx < items.length - 1 ? gap : 0);
    }
    totalW = Math.max(1, cursorX);
  } else if (layout === "vertical") {
    let cursorY = 0;
    totalW = Math.max(...items.map((i) => i.width));
    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      const x = Math.floor((totalW - it.width) / 2);
      rects.push({
        name: it.name ?? `item-${idx + 1}`,
        x,
        y: cursorY,
        width: it.width,
        height: it.height,
      });
      cursorY += it.height + (idx < items.length - 1 ? gap : 0);
    }
    totalH = Math.max(1, cursorY);
  } else {
    const cols = Math.max(
      1,
      Math.min(12, Math.round(options.cols ?? Math.ceil(Math.sqrt(items.length))))
    );
    const rows = Math.ceil(items.length / cols);
    const cellW = Math.max(...items.map((i) => i.width));
    const cellH = Math.max(...items.map((i) => i.height));
    totalW = cols * cellW + (cols - 1) * gap;
    totalH = rows * cellH + (rows - 1) * gap;
    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = col * (cellW + gap) + Math.floor((cellW - it.width) / 2);
      const y = row * (cellH + gap) + Math.floor((cellH - it.height) / 2);
      rects.push({ name: it.name ?? `item-${idx + 1}`, x, y, width: it.width, height: it.height });
    }
  }

  const out = new Uint8ClampedArray(totalW * totalH * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = bg.r;
    out[i + 1] = bg.g;
    out[i + 2] = bg.b;
    out[i + 3] = 255;
  }

  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const r = rects[idx];
    for (let y = 0; y < it.height; y++) {
      const srcOff = y * it.width * 4;
      const dstOff = ((r.y + y) * totalW + r.x) * 4;
      for (let x = 0; x < it.width; x++) {
        const s = srcOff + x * 4;
        const d = dstOff + x * 4;
        const alpha = it.rgba[s + 3] / 255;
        out[d] = clampByte(it.rgba[s] * alpha + out[d] * (1 - alpha));
        out[d + 1] = clampByte(it.rgba[s + 1] * alpha + out[d + 1] * (1 - alpha));
        out[d + 2] = clampByte(it.rgba[s + 2] * alpha + out[d + 2] * (1 - alpha));
        out[d + 3] = 255;
      }
    }
  }
  return { rgba: out, width: totalW, height: totalH, rects };
}

/** Packages multiple PNG byte buffers into a valid multi-resolution Windows `.ico` container. */
export function buildIcoFromPngBuffers(
  entries: Array<{ pngBytes: Uint8Array; size: number }>
): Uint8Array {
  if (entries.length === 0) throw new Error("At least one icon size is required for ICO.");
  const headerSize = 6 + entries.length * 16;
  const totalBytes = headerSize + entries.reduce((sum, e) => sum + e.pngBytes.byteLength, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // ICO type
  view.setUint16(4, entries.length, true);

  let dataOffset = headerSize;
  for (let i = 0; i < entries.length; i++) {
    const { pngBytes, size } = entries[i];
    const dim = size >= 256 ? 0 : Math.max(1, size);
    const dirOff = 6 + i * 16;
    out[dirOff] = dim;
    out[dirOff + 1] = dim;
    out[dirOff + 2] = 0;
    out[dirOff + 3] = 0;
    view.setUint16(dirOff + 4, 1, true);
    view.setUint16(dirOff + 6, 32, true);
    view.setUint32(dirOff + 8, pngBytes.byteLength, true);
    view.setUint32(dirOff + 12, dataOffset, true);
    out.set(pngBytes, dataOffset);
    dataOffset += pngBytes.byteLength;
  }
  return out;
}

/** Browser-canvas RGBA encode/decode helpers with clean environment checks. */
export function hasCanvasSupport(): boolean {
  if (typeof document === "undefined" || typeof URL === "undefined") return false;
  if (typeof URL.createObjectURL !== "function" || typeof Image === "undefined") return false;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return false;
  return true;
}

export async function decodeImageBytesToRgba(
  bytes: Uint8Array,
  filename = ""
): Promise<{ rgba: Uint8ClampedArray; width: number; height: number; format: ImageFormat }> {
  const fmt = detectImageFormat(bytes, filename);
  if (!fmt) {
    throw new Error(
      "That file does not look like a supported image (JPG, PNG, WebP, GIF, or BMP)."
    );
  }
  if (!hasCanvasSupport()) {
    throw new Error("Image pixel decoding requires the desktop app or a browser canvas.");
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const url = URL.createObjectURL(new Blob([copy.buffer], { type: FORMAT_TO_MIME[fmt] }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode that image file."));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return { rgba: data.data, width: canvas.width, height: canvas.height, format: fmt };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function encodeRgbaToImageBytes(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  format: "png" | "jpg" | "webp" = "png",
  quality = 92
): Promise<Uint8Array> {
  if (!hasCanvasSupport()) {
    throw new Error("Image encoding requires the desktop app or a browser canvas.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  const clamped = new Uint8ClampedArray(rgba.length);
  clamped.set(rgba);
  const imgData = new ImageData(clamped, width, height);
  ctx.putImageData(imgData, 0, 0);
  const mime = FORMAT_TO_MIME[format] ?? "image/png";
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

/** Runs an SVG string or file to PNG via Rust `resvg` in Tauri, or browser Canvas fallback. */
export async function convertSvgBytesToImage(
  svgText: string,
  options: { width?: number; height?: number; format?: "png" | "jpg"; background?: string } = {}
): Promise<{ bytes: Uint8Array; width: number; height: number; format: "png" | "jpg" }> {
  const trimmed = svgText.trim();
  if (!trimmed || !/<svg[\s>]/i.test(trimmed)) {
    throw new Error("That file does not look like a valid SVG vector image.");
  }
  const format = options.format ?? "png";

  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{ bytes: number[]; width: number; height: number; format: string }>(
      "render_svg_to_image",
      {
        req: {
          svg: trimmed,
          width: options.width,
          height: options.height,
          format,
          background: options.background,
        },
      }
    );
    return {
      bytes: new Uint8Array(res.bytes),
      width: res.width,
      height: res.height,
      format: res.format === "jpg" ? "jpg" : "png",
    };
  }

  if (!hasCanvasSupport()) {
    throw new Error("SVG rendering requires the desktop app or a browser canvas.");
  }

  const blob = new Blob([trimmed], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not parse SVG markup."));
      el.src = url;
    });
    const w = Math.max(16, Math.round(options.width ?? (img.naturalWidth || 512)));
    const h = Math.max(16, Math.round(options.height ?? (img.naturalHeight || 512)));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (options.background || format === "jpg") {
      ctx.fillStyle = options.background ?? "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);
    const outBytes = await encodeRgbaToImageBytes(
      ctx.getImageData(0, 0, w, h).data,
      w,
      h,
      format,
      92
    );
    return { bytes: outBytes, width: w, height: h, format };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Converts AVIF via bundled `ffmpeg` in Tauri or browser `<img>` decoder fallback. */
export async function convertAvifImage(
  bytes: Uint8Array,
  _filename: string,
  targetFormat: "jpg" | "png"
): Promise<{ bytes: Uint8Array; width: number; height: number; format: "jpg" | "png" }> {
  if (bytes.byteLength < 12) {
    throw new Error("That AVIF file is empty or too short.");
  }
  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const res = await invoke<{ bytes: number[]; width: number; height: number; format: string }>(
      "convert_avif_image",
      {
        bytes: Array.from(bytes),
        format: targetFormat,
      }
    );
    return {
      bytes: new Uint8Array(res.bytes),
      width: res.width,
      height: res.height,
      format: targetFormat,
    };
  }

  if (!hasCanvasSupport()) {
    throw new Error("AVIF conversion requires the desktop app or a browser canvas.");
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const url = URL.createObjectURL(new Blob([copy.buffer], { type: "image/avif" }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode that AVIF image."));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (targetFormat === "jpg") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);
    const outBytes = await encodeRgbaToImageBytes(
      ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      canvas.width,
      canvas.height,
      targetFormat,
      92
    );
    return { bytes: outBytes, width: canvas.width, height: canvas.height, format: targetFormat };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Runs `applyPixelFilterToRgba` over raw image file bytes using Canvas. */
export async function processImageWithFilter(
  bytes: Uint8Array,
  filename: string,
  spec: PixelFilterSpec,
  outputFormat?: "png" | "jpg" | "webp",
  quality = 92
): Promise<{
  bytes: Uint8Array;
  width: number;
  height: number;
  format: "png" | "jpg" | "webp";
  mime: string;
}> {
  const decoded = await decodeImageBytesToRgba(bytes, filename);
  const filtered = applyPixelFilterToRgba(decoded.rgba, decoded.width, decoded.height, spec);
  const needsAlpha = spec.kind === "green-screen" || spec.kind === "remove-white";
  const fmt: "png" | "jpg" | "webp" =
    outputFormat ??
    (needsAlpha
      ? "png"
      : decoded.format === "jpg" || decoded.format === "webp"
        ? decoded.format
        : "png");
  const outBytes = await encodeRgbaToImageBytes(
    filtered,
    decoded.width,
    decoded.height,
    fmt,
    quality
  );
  return {
    bytes: outBytes,
    width: decoded.width,
    height: decoded.height,
    format: fmt,
    mime: FORMAT_TO_MIME[fmt],
  };
}

export async function runSimpleBatchImage(
  files: Array<{ bytes: Uint8Array; name: string }>,
  options: Parameters<typeof processImage>[2]
): Promise<
  Array<{ name: string; bytes: Uint8Array; format: ImageFormat; width: number; height: number }>
> {
  const out: Array<{
    name: string;
    bytes: Uint8Array;
    format: ImageFormat;
    width: number;
    height: number;
  }> = [];
  for (const f of files) {
    const res = await processImage(f.bytes, f.name, options);
    out.push({ name: f.name, ...res });
  }
  return out;
}

export interface ImageInspectionSummary {
  format: ImageFormat;
  width: number;
  height: number;
  aspectRatio: string;
  megapixels: string;
  dpi: number | null;
  hasMetadata: boolean;
  byteLength: number;
  pngBitDepth?: number;
  pngHasAlpha?: boolean;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return Math.max(1, x);
}

function readExtendedDimensions(
  bytes: Uint8Array,
  fmt: ImageFormat
): { width: number; height: number; pngBitDepth?: number; pngHasAlpha?: boolean } | null {
  const base = readImageDimensionsFromHeader(bytes);
  if (fmt === "png" && base && bytes.length >= 26) {
    const colorType = bytes[25];
    return {
      ...base,
      pngBitDepth: bytes[24],
      pngHasAlpha: colorType === 4 || colorType === 6,
    };
  }
  if (base) return base;

  if (fmt === "gif" && bytes.length >= 10) {
    const view = new DataView(bytes.buffer, bytes.byteOffset + 6, 4);
    return { width: view.getUint16(0, true), height: view.getUint16(2, true) };
  }
  if (fmt === "bmp" && bytes.length >= 26) {
    const view = new DataView(bytes.buffer, bytes.byteOffset + 18, 8);
    return { width: Math.abs(view.getInt32(0, true)), height: Math.abs(view.getInt32(4, true)) };
  }
  if (fmt === "webp" && bytes.length >= 30) {
    const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
    if (chunk === "VP8X" && bytes.length >= 30) {
      const w = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
      const h = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
      return { width: w, height: h };
    }
    if (chunk === "VP8 " && bytes.length >= 30) {
      const view = new DataView(bytes.buffer, bytes.byteOffset + 26, 4);
      return { width: view.getUint16(0, true) & 0x3fff, height: view.getUint16(2, true) & 0x3fff };
    }
    if (chunk === "VP8L" && bytes.length >= 25) {
      const bits = bytes[21] | (bytes[22] << 8) | (bytes[23] << 16) | (bytes[24] << 24);
      const w = (bits & 0x3fff) + 1;
      const h = ((bits >> 14) & 0x3fff) + 1;
      return { width: w, height: h };
    }
  }
  return null;
}

/** Reads dimensions, aspect ratio, DPI, and EXIF/chunk presence cleanly without Canvas. */
export function inspectImageFile(bytes: Uint8Array, filename = ""): ImageInspectionSummary {
  const fmt = detectImageFormat(bytes, filename);
  if (!fmt) {
    throw new Error(
      "That file does not look like a supported image (JPG, PNG, WebP, GIF, or BMP)."
    );
  }
  const dims = readExtendedDimensions(bytes, fmt);
  if (!dims || dims.width <= 0 || dims.height <= 0) {
    throw new Error("Could not read image dimensions from header bytes.");
  }
  const g = gcd(dims.width, dims.height);
  return {
    format: fmt,
    width: dims.width,
    height: dims.height,
    aspectRatio: `${Math.round(dims.width / g)}:${Math.round(dims.height / g)}`,
    megapixels: ((dims.width * dims.height) / 1_000_000).toFixed(2),
    dpi: readImageDpi(bytes),
    hasMetadata: detectMetadataPresence(bytes),
    byteLength: bytes.byteLength,
    pngBitDepth: dims.pngBitDepth,
    pngHasAlpha: dims.pngHasAlpha,
  };
}
