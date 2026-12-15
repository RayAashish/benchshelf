#!/usr/bin/env node
/**
 * Generates deterministic small sample fixtures under tests/fixtures/
 * for unit, Rust, and Playwright E2E tests.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { zipSync } from "fflate";

const outDir = path.join(process.cwd(), "tests", "fixtures");
fs.mkdirSync(outDir, { recursive: true });

// 1. sample.png (64x64 RGBA)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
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
function makePng(w, h) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const i = y * (w * 4 + 1) + 1 + x * 4;
      raw[i] = (x * 4) % 256;
      raw[i + 1] = (y * 4) % 256;
      raw[i + 2] = 220;
      raw[i + 3] = 255;
    }
  }
  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}
const pngBuf = makePng(64, 64);
fs.writeFileSync(path.join(outDir, "sample.png"), pngBuf);

// 2. sample.jpg + sample.webp using macOS sips / ffmpeg when available, or minimal fallback
if (process.platform === "darwin") {
  execFileSync(
    "sips",
    [
      "-s",
      "format",
      "jpeg",
      path.join(outDir, "sample.png"),
      "--out",
      path.join(outDir, "sample.jpg"),
    ],
    {
      stdio: "ignore",
    }
  );
  // Inject a deterministic APP1 EXIF marker into sample.jpg for exif-remover tests
  const rawJpg = fs.readFileSync(path.join(outDir, "sample.jpg"));
  const app1Payload = Buffer.from("Exif\0\0MM\0*\0\0\0\x08\0\0\0\0\0\0CameraTest", "latin1");
  const app1Len = Buffer.alloc(2);
  app1Len.writeUInt16BE(app1Payload.length + 2, 0);
  const app1Segment = Buffer.concat([Buffer.from([0xff, 0xe1]), app1Len, app1Payload]);
  const jpgWithExif = Buffer.concat([rawJpg.subarray(0, 2), app1Segment, rawJpg.subarray(2)]);
  fs.writeFileSync(path.join(outDir, "sample.jpg"), jpgWithExif);
}

// 3. sample.pdf (2 pages with searchable text)
const pdfDoc = await PDFDocument.create();
const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
const p1 = pdfDoc.addPage([400, 300]);
p1.drawText("Toolbox Sample PDF Page One", {
  x: 36,
  y: 240,
  size: 16,
  font,
  color: rgb(0.1, 0.1, 0.1),
});
p1.drawRectangle({ x: 36, y: 120, width: 120, height: 80, color: rgb(0.18, 0.36, 0.92) });
const p2 = pdfDoc.addPage([400, 300]);
p2.drawText("Toolbox Sample PDF Page Two", {
  x: 36,
  y: 240,
  size: 16,
  font,
  color: rgb(0.1, 0.1, 0.1),
});
const pdfBytes = await pdfDoc.save();
fs.writeFileSync(path.join(outDir, "sample.pdf"), Buffer.from(pdfBytes));

// 4. Text & Data fixtures
const csvText =
  "name,role,city\nAda Lovelace,Mathematician,London\nGrace Hopper,Compiler Pioneer,New York\n";
fs.writeFileSync(path.join(outDir, "sample.csv"), csvText, "utf8");

const jsonText = JSON.stringify(
  [
    { name: "Ada Lovelace", role: "Mathematician", city: "London" },
    { name: "Grace Hopper", role: "Compiler Pioneer", city: "New York" },
  ],
  null,
  2
);
fs.writeFileSync(path.join(outDir, "sample.json"), `${jsonText}\n`, "utf8");

const yamlText = "app: Toolbox\nlocalOnly: true\ncategories:\n  - images\n  - pdf\n  - media\n";
fs.writeFileSync(path.join(outDir, "sample.yaml"), yamlText, "utf8");

const txtText = "Banana\napple\nApple\ncherry\nbanana\n";
fs.writeFileSync(path.join(outDir, "sample.txt"), txtText, "utf8");

const mdText =
  "# Toolbox Sample\n\nEverything works **locally** on your computer.\n\n- Zero uploads\n- Fast & calm\n";
fs.writeFileSync(path.join(outDir, "sample.md"), mdText, "utf8");

// 5. sample.zip
const zipBytes = zipSync({
  "readme.txt": new TextEncoder().encode("Inside sample zip\n"),
  "data/sample.json": new TextEncoder().encode(jsonText),
});
fs.writeFileSync(path.join(outDir, "sample.zip"), Buffer.from(zipBytes));

// 6. sample.webp (valid minimal lossless VP8L RIFF WebP)
// Using ffmpeg if already downloaded, else cwebp/libwebp or minimal VP8L
const ffmpegPath = path.join(process.cwd(), "src-tauri", "binaries", "ffmpeg-aarch64-apple-darwin");
if (fs.existsSync(ffmpegPath)) {
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      path.join(outDir, "sample.png"),
      path.join(outDir, "sample.webp"),
    ],
    { stdio: "inherit" }
  );
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      "color=c=#2F5BEA:s=160x120:d=1",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=440:duration=1",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-shortest",
      path.join(outDir, "sample.mp4"),
    ],
    { stdio: "inherit" }
  );
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=440:duration=1",
      "-c:a",
      "libmp3lame",
      path.join(outDir, "sample.mp3"),
    ],
    { stdio: "inherit" }
  );
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      path.join(outDir, "sample.png"),
      path.join(outDir, "sample.avif"),
    ],
    { stdio: "inherit" }
  );
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      path.join(outDir, "sample.mp4"),
      "-vf",
      "fps=2,scale=64:64",
      path.join(outDir, "sample.gif"),
    ],
    { stdio: "inherit" }
  );
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      path.join(outDir, "sample.png"),
      path.join(outDir, "sample.bmp"),
    ],
    { stdio: "inherit" }
  );
}

// 7. Wave B vector & Office OpenXML fixtures (sample.svg, sample.html, sample.docx, sample.pptx)
fs.writeFileSync(
  path.join(outDir, "sample.svg"),
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#2F5BEA"/><circle cx="32" cy="32" r="18" fill="#FFFFFF"/></svg>\n',
  "utf8"
);
fs.writeFileSync(
  path.join(outDir, "sample.html"),
  "<!doctype html><html><body><h1>Benchshelf Report</h1><p>Processed <strong>100% locally</strong> on macOS.</p><ul><li>Offline</li><li>Zero telemetry</li></ul></body></html>\n",
  "utf8"
);

const docxZip = zipSync({
  "[Content_Types].xml": new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>'
  ),
  "word/document.xml": new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Benchshelf Sample Doc</w:t></w:r></w:p><w:p><w:r><w:t>Everything stays on your computer.</w:t></w:r></w:p></w:body></w:document>'
  ),
});
fs.writeFileSync(path.join(outDir, "sample.docx"), Buffer.from(docxZip));

const pptxZip = zipSync({
  "[Content_Types].xml": new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>'
  ),
  "ppt/slides/slide1.xml": new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree><p:sp><p:nvSpPr><p:nvPr><p:ph type="ctrTitle"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>Benchshelf Slides</a:t></a:r></a:p></p:txBody></p:sp><p:sp><p:txBody><a:p><a:r><a:t>Local presentation deck conversion</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>'
  ),
});
fs.writeFileSync(path.join(outDir, "sample.pptx"), Buffer.from(pptxZip));

console.log("Generated fixtures:", fs.readdirSync(outDir).sort().join(", "));
