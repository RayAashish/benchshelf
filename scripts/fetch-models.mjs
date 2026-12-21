#!/usr/bin/env node
/**
 * Downloads the compact Apache-2.0 U2-Net Portable (u2netp.onnx, ~4.4 MB) model
 * at build/setup time into public/models/u2netp.onnx so background removal runs
 * 100% offline with zero runtime network downloads.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const MODEL_URL = "https://huggingface.co/edgetools/u2netp/resolve/main/u2netp.onnx";
const EXPECTED_BYTES = 4574861;
const EXPECTED_SHA256 = "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8";

const outDir = path.join(process.cwd(), "public", "models");
const destPath = path.join(outDir, "u2netp.onnx");
fs.mkdirSync(outDir, { recursive: true });

if (fs.existsSync(destPath) && fs.statSync(destPath).size === EXPECTED_BYTES) {
  console.log("Already present: public/models/u2netp.onnx");
  process.exit(0);
}

const tmpPath = `${destPath}.tmp`;
console.log(`Downloading offline segmentation model (${MODEL_URL})...`);
const curlBin = process.platform === "win32" ? "curl.exe" : "curl";
try {
  execFileSync(curlBin, ["-fL", "--retry", "3", "-o", tmpPath, MODEL_URL], { stdio: "inherit" });
  const buf = fs.readFileSync(tmpPath);
  if (buf.byteLength !== EXPECTED_BYTES) {
    throw new Error(`Unexpected u2netp.onnx size: ${buf.byteLength} (expected ${EXPECTED_BYTES})`);
  }
  const sha = crypto.createHash("sha256").update(buf).digest("hex");
  if (sha !== EXPECTED_SHA256) {
    throw new Error(`SHA-256 mismatch for u2netp.onnx: got ${sha}`);
  }
  fs.renameSync(tmpPath, destPath);
  console.log(`Saved public/models/u2netp.onnx (${buf.byteLength} bytes, sha256:${sha})`);
} catch (err) {
  fs.rmSync(tmpPath, { force: true });
  throw err;
}
