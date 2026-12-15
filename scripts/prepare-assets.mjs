#!/usr/bin/env node
/**
 * Stages local offline runtime assets into public/ so OCR (tesseract.js) and
 * browser-mode HEIC decoding never make external CDN requests at runtime.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const rootDir = process.cwd();
const require = createRequire(import.meta.url);

function copyIfChanged(src, dest) {
  if (!fs.existsSync(src)) {
    throw new Error(`Missing local dependency asset: ${src}`);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const srcStat = fs.statSync(src);
  if (fs.existsSync(dest)) {
    const dstStat = fs.statSync(dest);
    if (dstStat.size === srcStat.size && dstStat.mtimeMs >= srcStat.mtimeMs) {
      return false;
    }
  }
  fs.copyFileSync(src, dest);
  return true;
}

function stageOcrAssets() {
  const ocrDir = path.join(rootDir, "public", "ocr");
  fs.mkdirSync(ocrDir, { recursive: true });

  const tesseractPkgDir = path.dirname(require.resolve("tesseract.js/package.json"));
  const workerSrc = path.join(tesseractPkgDir, "dist", "worker.min.js");
  copyIfChanged(workerSrc, path.join(ocrDir, "worker.min.js"));

  const tesseractRequire = createRequire(path.join(tesseractPkgDir, "package.json"));
  const coreDir = path.dirname(tesseractRequire.resolve("tesseract.js-core/package.json"));
  for (const file of [
    "tesseract-core-lstm.wasm.js",
    "tesseract-core-lstm.wasm",
    "tesseract-core-simd-lstm.wasm.js",
    "tesseract-core-simd-lstm.wasm",
  ]) {
    const src = path.join(coreDir, file);
    if (fs.existsSync(src)) {
      copyIfChanged(src, path.join(ocrDir, file));
    }
  }

  const engDir = path.dirname(require.resolve("@tesseract.js-data/eng/package.json"));
  const engFile = path.join(engDir, "4.0.0", "eng.traineddata.gz");
  copyIfChanged(engFile, path.join(ocrDir, "eng.traineddata.gz"));

  // Discover all local language packs present in public/ocr/ so dropping extra .traineddata.gz works cleanly
  const langs = fs
    .readdirSync(ocrDir)
    .filter((f) => f.endsWith(".traineddata.gz"))
    .map((f) => f.replace(/\.traineddata\.gz$/, ""))
    .sort();
  fs.writeFileSync(
    path.join(ocrDir, "languages.json"),
    JSON.stringify({ languages: langs }, null, 2) + "\n"
  );
}

function stageHeifAssets() {
  const heifDir = path.join(rootDir, "public", "heif");
  fs.mkdirSync(heifDir, { recursive: true });
  const heifPkgDir = path.dirname(require.resolve("libheif-js/package.json"));
  const wasmDir = path.join(heifPkgDir, "libheif-wasm");
  for (const file of ["libheif-bundle.mjs", "libheif.wasm"]) {
    const src = path.join(wasmDir, file);
    if (fs.existsSync(src)) {
      copyIfChanged(src, path.join(heifDir, file));
    }
  }
}

function stageOrtAssets() {
  const ortDir = path.join(rootDir, "public", "ort");
  fs.mkdirSync(ortDir, { recursive: true });
  const distDir = path.dirname(require.resolve("onnxruntime-web"));
  for (const file of ["ort-wasm-simd-threaded.wasm", "ort-wasm-simd-threaded.mjs"]) {
    const src = path.join(distDir, file);
    if (fs.existsSync(src)) {
      copyIfChanged(src, path.join(ortDir, file));
    }
  }
}

stageOcrAssets();
stageHeifAssets();
stageOrtAssets();
console.log(
  "Prepared local offline OCR, HEIF, and ONNX runtime assets under public/ocr, public/heif, and public/ort."
);
