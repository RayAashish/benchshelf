#!/usr/bin/env node
/**
 * Downloads pinned static ffmpeg binaries from eugeneware/ffmpeg-static (b6.1.1)
 * into src-tauri/binaries/ffmpeg-<target-triple>.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const RELEASE_TAG = "b6.1.1";
const BASE_URL = `https://github.com/eugeneware/ffmpeg-static/releases/download/${RELEASE_TAG}`;

const TARGET_ASSETS = {
  "aarch64-apple-darwin": "ffmpeg-darwin-arm64.gz",
  "x86_64-apple-darwin": "ffmpeg-darwin-x64.gz",
  "x86_64-unknown-linux-gnu": "ffmpeg-linux-x64.gz",
  "aarch64-unknown-linux-gnu": "ffmpeg-linux-arm64.gz",
  "x86_64-pc-windows-msvc": "ffmpeg-win32-x64.gz",
};

function detectHostTriple() {
  if (process.platform === "darwin") {
    return process.arch === "arm64" ? "aarch64-apple-darwin" : "x86_64-apple-darwin";
  }
  if (process.platform === "linux") {
    return process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu";
  }
  if (process.platform === "win32") {
    return "x86_64-pc-windows-msvc";
  }
  throw new Error(`Unsupported platform: ${process.platform} ${process.arch}`);
}

const args = process.argv.slice(2);
let targets = [];
if (args.includes("--all-macos")) {
  targets = ["aarch64-apple-darwin", "x86_64-apple-darwin"];
} else if (args.length > 0) {
  targets = args.filter((a) => !a.startsWith("-"));
} else {
  targets = [detectHostTriple()];
}

const outDir = path.join(process.cwd(), "src-tauri", "binaries");
fs.mkdirSync(outDir, { recursive: true });

for (const triple of targets) {
  const asset = TARGET_ASSETS[triple];
  if (!asset) {
    console.error(`Unknown target triple: ${triple}`);
    process.exit(1);
  }
  const ext = triple.includes("windows") ? ".exe" : "";
  const destPath = path.join(outDir, `ffmpeg-${triple}${ext}`);

  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1024 * 1024) {
    console.log(`Already present: ${path.relative(process.cwd(), destPath)}`);
    continue;
  }

  const url = `${BASE_URL}/${asset}`;
  const gzTemp = `${destPath}.gz.tmp`;
  console.log(`Downloading ${url}...`);

  const curlBin = process.platform === "win32" ? "curl.exe" : "curl";
  try {
    execFileSync(curlBin, ["-fL", "--retry", "3", "-o", gzTemp, url], { stdio: "inherit" });
    const gzBuffer = fs.readFileSync(gzTemp);
    const binBuffer = zlib.gunzipSync(gzBuffer);
    fs.writeFileSync(destPath, binBuffer);
    fs.rmSync(gzTemp, { force: true });
  } catch (err) {
    fs.rmSync(gzTemp, { force: true });
    throw err;
  }

  if (!triple.includes("windows")) {
    fs.chmodSync(destPath, 0o755);
  }
  const stat = fs.statSync(destPath);
  console.log(
    `Saved ${path.relative(process.cwd(), destPath)} (${(stat.size / (1024 * 1024)).toFixed(1)} MB)`
  );
}
