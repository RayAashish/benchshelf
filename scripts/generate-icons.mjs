#!/usr/bin/env node
/**
 * Generates Benchshelf SVG brand assets (light, dark, mono), high-resolution PNGs,
 * monochrome macOS menu-bar template icon, and full platform icon set via `pnpm tauri icon`.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const rootDir = process.cwd();
const iconsDir = path.join(rootDir, "src-tauri", "icons");
const brandDir = path.join(rootDir, "public", "brand");
fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(brandDir, { recursive: true });

function makeBrandSvg(shelfFill, frameFill, withRoundedBg = false) {
  const bg = withRoundedBg
    ? `<rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="#2F5BEA"/>\n  `
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">
  ${bg}<rect x="6" y="5.5" width="13.5" height="4" rx="2" fill="${shelfFill}"/>
  <circle cx="23.75" cy="7.5" r="2.25" fill="${shelfFill}"/>
  <rect x="3.5" y="13.5" width="25" height="4.5" rx="2.25" fill="${frameFill}"/>
  <path d="M8.5 17.5L6 26.5M23.5 17.5L26 26.5" stroke="${frameFill}" stroke-width="3.25" stroke-linecap="round"/>
</svg>
`;
}

// Standalone SVG brand variants (light, dark, monochrome, app badge)
fs.writeFileSync(path.join(brandDir, "logo-light.svg"), makeBrandSvg("#2F5BEA", "#1B1B1A"));
fs.writeFileSync(path.join(brandDir, "logo-dark.svg"), makeBrandSvg("#7CA0FF", "#F2F1ED"));
fs.writeFileSync(
  path.join(brandDir, "logo-mono.svg"),
  makeBrandSvg("currentColor", "currentColor")
);
fs.writeFileSync(path.join(brandDir, "logo-badge.svg"), makeBrandSvg("#DCE6FF", "#FFFFFF", true));

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function sdRoundedRect(px, py, x0, y0, x1, y1, r) {
  const cx = (x0 + x1) * 0.5;
  const cy = (y0 + y1) * 0.5;
  const hx = (x1 - x0) * 0.5 - r;
  const hy = (y1 - y0) * 0.5 - r;
  const dx = Math.abs(px - cx) - hx;
  const dy = Math.abs(py - cy) - hy;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by, r) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay)));
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function blendColor(dstR, dstG, dstB, dstA, srcR, srcG, srcB, cov) {
  const a = clamp01(cov);
  const outA = a + dstA * (1 - a);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    (srcR * a + dstR * dstA * (1 - a)) / outA,
    (srcG * a + dstG * dstA * (1 - a)) / outA,
    (srcB * a + dstB * dstA * (1 - a)) / outA,
    outA,
  ];
}

function renderBenchshelfIcon(size, { monochrome = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const aa = 1.1 / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;

      // Normalize to 32x32 design coordinates
      const u = nx * 32;
      const v = ny * 32;

      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      if (!monochrome) {
        const bgDist = sdRoundedRect(u, v, 1.5, 1.5, 30.5, 30.5, 6.8) / 32;
        const bgCov = clamp01(0.5 - bgDist / aa);
        if (bgCov > 0) {
          // Warm cobalt gradient #2F5BEA -> #244BC8
          const grad = ny * 0.14;
          r = 47 - Math.round(grad * 80);
          g = 91 - Math.round(grad * 110);
          b = 234 - Math.round(grad * 120);
          a = bgCov;
        }
      }

      if (a > 0 || monochrome) {
        // Inset glyph proportionally inside the 1024px macOS icon badge for balanced padding
        const sx = monochrome ? u : (u - 16) * 1.32 + 16;
        const sy = monochrome ? v : (v - 16) * 1.32 + 16;

        const dShelf = sdRoundedRect(sx, sy, 6, 5.5, 19.5, 9.5, 2) / 32;
        const dDot = (Math.hypot(sx - 23.75, sy - 7.5) - 2.25) / 32;
        const dAccent = Math.min(dShelf, dDot);

        const dBench = sdRoundedRect(sx, sy, 3.5, 13.5, 28.5, 18.0, 2.25) / 32;
        const dLegL = sdSegment(sx, sy, 8.5, 17.5, 6.0, 26.5, 1.62) / 32;
        const dLegR = sdSegment(sx, sy, 23.5, 17.5, 26.0, 26.5, 1.62) / 32;
        const dFrame = Math.min(dBench, dLegL, dLegR);

        const cAccent = clamp01(0.5 - dAccent / aa);
        const cFrame = clamp01(0.5 - dFrame / aa);

        if (monochrome) {
          [r, g, b, a] = blendColor(0, 0, 0, 0, 27, 27, 26, Math.max(cAccent, cFrame));
        } else {
          if (cAccent > 0) {
            [r, g, b, a] = blendColor(r, g, b, a, 214, 226, 255, cAccent);
          }
          if (cFrame > 0) {
            [r, g, b, a] = blendColor(r, g, b, a, 255, 255, 255, cFrame);
          }
        }
      }

      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(r);
      rgba[idx + 1] = Math.round(g);
      rgba[idx + 2] = Math.round(b);
      rgba[idx + 3] = Math.round(a * 255);
    }
  }
  return rgba;
}

const masterPngPath = path.join(iconsDir, "app-icon-1024.png");
fs.writeFileSync(masterPngPath, encodePng(1024, 1024, renderBenchshelfIcon(1024)));
fs.writeFileSync(
  path.join(iconsDir, "menubar-template.png"),
  encodePng(32, 32, renderBenchshelfIcon(32, { monochrome: true }))
);
fs.writeFileSync(
  path.join(iconsDir, "menubar-template@2x.png"),
  encodePng(64, 64, renderBenchshelfIcon(64, { monochrome: true }))
);

// Generate complete Tauri v2 platform icon set (macOS .icns, .ico, PNG sizes) from 1024px master
execFileSync("pnpm", ["tauri", "icon", masterPngPath, "-o", iconsDir], {
  stdio: "inherit",
});
fs.rmSync(path.join(iconsDir, "android"), { recursive: true, force: true });
fs.rmSync(path.join(iconsDir, "ios"), { recursive: true, force: true });
console.log("Generated Benchshelf brand SVGs, menu bar template PNGs, and Tauri icon set.");
