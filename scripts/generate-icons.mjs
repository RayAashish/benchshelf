#!/usr/bin/env node
/**
 * Generates local Toolbox app icons (PNG, macOS .icns, Windows .ico) under src-tauri/icons/.
 * Pure Node + macOS iconutil, zero external assets required.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const iconsDir = path.join(process.cwd(), "src-tauri", "icons");
fs.mkdirSync(iconsDir, { recursive: true });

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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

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

function drawToolboxIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const s = size;
  const radius = s * 0.22;
  const pad = s * 0.06;

  // Colors: #2F5BEA background, #FFFFFF foreground glyph
  const bgR = 47,
    bgG = 91,
    bgB = 234;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const idx = (y * s + x) * 4;
      // Rounded square mask
      const rx = Math.max(pad + radius - x, 0, x - (s - pad - radius));
      const ry = Math.max(pad + radius - y, 0, y - (s - pad - radius));
      const dist = Math.hypot(rx, ry);
      if (dist > radius + 0.8) {
        rgba[idx + 3] = 0;
        continue;
      }
      const edgeAlpha = dist > radius - 0.8 ? Math.max(0, Math.min(1, radius + 0.8 - dist)) : 1;

      const nx = x / s;
      const ny = y / s;

      // Minimalist white toolbox silhouette inside the rounded square
      const inHandleOuter = nx >= 0.37 && nx <= 0.63 && ny >= 0.25 && ny <= 0.37;
      const inHandleInner = nx >= 0.42 && nx <= 0.58 && ny >= 0.3 && ny <= 0.37;
      const inHandle = inHandleOuter && !inHandleInner;

      const inBody = nx >= 0.23 && nx <= 0.77 && ny >= 0.36 && ny <= 0.74;
      const inDivider = nx >= 0.23 && nx <= 0.77 && ny >= 0.5 && ny <= 0.535;
      const inLatch = nx >= 0.46 && nx <= 0.54 && ny >= 0.48 && ny <= 0.58;

      const isGlyph = inHandle || (inBody && !inDivider) || inLatch;

      if (isGlyph && !inDivider) {
        rgba[idx] = 255;
        rgba[idx + 1] = 255;
        rgba[idx + 2] = 255;
      } else if (inDivider && !inLatch) {
        rgba[idx] = bgR;
        rgba[idx + 1] = bgG;
        rgba[idx + 2] = bgB;
      } else {
        rgba[idx] = bgR;
        rgba[idx + 1] = bgG;
        rgba[idx + 2] = bgB;
      }
      rgba[idx + 3] = Math.round(edgeAlpha * 255);
    }
  }
  return encodePng(size, size, rgba);
}

function encodeIco(pngBuffers) {
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // ICO
  header.writeUInt16LE(count, 4);

  const entries = [];
  let offset = 6 + count * 16;
  for (const { size, buf } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size;
    entry[1] = size >= 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += buf.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...pngBuffers.map((p) => p.buf)]);
}

const p32 = drawToolboxIcon(32);
const p128 = drawToolboxIcon(128);
const p256 = drawToolboxIcon(256);
const p512 = drawToolboxIcon(512);

fs.writeFileSync(path.join(iconsDir, "32x32.png"), p32);
fs.writeFileSync(path.join(iconsDir, "128x128.png"), p128);
fs.writeFileSync(path.join(iconsDir, "128x128@2x.png"), p256);
fs.writeFileSync(path.join(iconsDir, "icon.png"), p512);
fs.writeFileSync(
  path.join(iconsDir, "icon.ico"),
  encodeIco([
    { size: 32, buf: p32 },
    { size: 128, buf: p128 },
    { size: 256, buf: p256 },
  ])
);

// Build macOS .icns using built-in iconutil if on macOS
if (process.platform === "darwin") {
  const iconsetDir = path.join(iconsDir, "icon.iconset");
  fs.mkdirSync(iconsetDir, { recursive: true });
  const specs = [
    ["icon_16x16.png", 16],
    ["icon_16x16@2x.png", 32],
    ["icon_32x32.png", 32],
    ["icon_32x32@2x.png", 64],
    ["icon_128x128.png", 128],
    ["icon_128x128@2x.png", 256],
    ["icon_256x256.png", 256],
    ["icon_256x256@2x.png", 512],
    ["icon_512x512.png", 512],
    ["icon_512x512@2x.png", 1024],
  ];
  for (const [name, sz] of specs) {
    fs.writeFileSync(path.join(iconsetDir, name), drawToolboxIcon(sz));
  }
  execFileSync("iconutil", ["-c", "icns", iconsetDir, "-o", path.join(iconsDir, "icon.icns")]);
  fs.rmSync(iconsetDir, { recursive: true, force: true });
}

console.log("Generated Toolbox app icons in src-tauri/icons/");
