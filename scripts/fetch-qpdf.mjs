#!/usr/bin/env node
/**
 * Downloads official Apache-2.0 qpdf v12.4.3 binaries for the current host OS:
 *   - macOS: arm64 + x86_64 binaries under src-tauri/binaries/qpdf-<triple> and
 *     universal fat binary src-tauri/resources/lib/libqpdf.30.dylib (patched @rpath).
 *   - Windows (x64): src-tauri/binaries/qpdf-x86_64-pc-windows-msvc.exe plus
 *     required runtime DLLs under src-tauri/resources/qpdf-win-dll/ (and beside
 *     the sidecar for `cargo test`).
 *   - Linux (x64 / arm64): src-tauri/binaries/qpdf-<triple> plus bundled shared
 *     libraries under src-tauri/resources/qpdf-linux-lib/.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const QPDF_VERSION = "12.4.3";
const BASE_URL = `https://github.com/qpdf/qpdf/releases/download/v${QPDF_VERSION}`;
const CURL_BIN = process.platform === "win32" ? "curl.exe" : "curl";

const rootDir = process.cwd();
const binDir = path.join(rootDir, "src-tauri", "binaries");
fs.mkdirSync(binDir, { recursive: true });

function downloadFile(url, destPath) {
  console.log(`Downloading ${url}...`);
  execFileSync(CURL_BIN, ["-fL", "--retry", "3", "-o", destPath, url], { stdio: "inherit" });
}

function fetchMacos(tmpDir) {
  const targets = [
    { triple: "aarch64-apple-darwin", zipName: `qpdf-${QPDF_VERSION}-bin-macos-arm64.zip` },
    { triple: "x86_64-apple-darwin", zipName: `qpdf-${QPDF_VERSION}-bin-macos-x86_64.zip` },
  ];
  const resLibDir = path.join(rootDir, "src-tauri", "resources", "lib");
  const universalDylib = path.join(resLibDir, "libqpdf.30.dylib");
  fs.mkdirSync(resLibDir, { recursive: true });

  const allPresent =
    fs.existsSync(universalDylib) &&
    targets.every((t) => fs.existsSync(path.join(binDir, `qpdf-${t.triple}`)));
  if (allPresent) {
    console.log("Already present: macOS qpdf sidecars and universal libqpdf.30.dylib");
    return;
  }

  const archDylibs = [];
  for (const target of targets) {
    const zipPath = path.join(tmpDir, target.zipName);
    const extractDir = path.join(tmpDir, target.triple);
    fs.mkdirSync(extractDir, { recursive: true });

    downloadFile(`${BASE_URL}/${target.zipName}`, zipPath);
    execFileSync("unzip", ["-q", zipPath, "-d", extractDir], { stdio: "inherit" });

    const srcBin = path.join(extractDir, "bin", "qpdf");
    const srcLib = path.join(extractDir, "lib", "libqpdf.30.dylib");
    if (!fs.existsSync(srcBin) || !fs.existsSync(srcLib)) {
      throw new Error(`Unexpected archive layout in ${target.zipName}`);
    }

    const destBin = path.join(binDir, `qpdf-${target.triple}`);
    fs.copyFileSync(srcBin, destBin);
    fs.chmodSync(destBin, 0o755);

    // Ensure rpath resolves both inside Benchshelf.app (Contents/Resources/lib) and dev tree
    for (const rpath of ["@loader_path/../Resources/lib", "@loader_path/../resources/lib"]) {
      try {
        execFileSync("install_name_tool", ["-add_rpath", rpath, destBin], { stdio: "pipe" });
      } catch {
        // Ignore if rpath already added
      }
    }

    archDylibs.push(srcLib);
  }

  execFileSync("lipo", ["-create", ...archDylibs, "-output", universalDylib], { stdio: "inherit" });
  fs.chmodSync(universalDylib, 0o755);
  console.log("Saved qpdf macOS sidecars and universal libqpdf.30.dylib.");
}

function fetchWindows(tmpDir) {
  const triple = "x86_64-pc-windows-msvc";
  const zipName = `qpdf-${QPDF_VERSION}-msvc64.zip`;
  const destBin = path.join(binDir, `qpdf-${triple}.exe`);
  const resDllDir = path.join(rootDir, "src-tauri", "resources", "qpdf-win-dll");
  fs.mkdirSync(resDllDir, { recursive: true });

  if (fs.existsSync(destBin) && fs.existsSync(path.join(resDllDir, "qpdf30.dll"))) {
    console.log("Already present: Windows qpdf sidecar and runtime DLLs");
    return;
  }

  const zipPath = path.join(tmpDir, zipName);
  const extractDir = path.join(tmpDir, "win64");
  fs.mkdirSync(extractDir, { recursive: true });

  downloadFile(`${BASE_URL}/${zipName}`, zipPath);
  const psSrc = zipPath.replace(/'/g, "''");
  const psDst = extractDir.replace(/'/g, "''");
  execFileSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-Command",
      `Expand-Archive -LiteralPath '${psSrc}' -DestinationPath '${psDst}' -Force`,
    ],
    { stdio: "inherit" }
  );

  const srcBinDir = path.join(extractDir, `qpdf-${QPDF_VERSION}-msvc64`, "bin");
  const srcBin = path.join(srcBinDir, "qpdf.exe");
  if (!fs.existsSync(srcBin)) {
    throw new Error(`Unexpected archive layout in ${zipName}: missing bin/qpdf.exe`);
  }

  fs.copyFileSync(srcBin, destBin);
  for (const entry of fs.readdirSync(srcBinDir)) {
    if (!entry.toLowerCase().endsWith(".dll")) continue;
    const srcDll = path.join(srcBinDir, entry);
    // Bundle alongside benchshelf.exe / qpdf.exe in installers, and beside sidecar for cargo test
    fs.copyFileSync(srcDll, path.join(resDllDir, entry));
    fs.copyFileSync(srcDll, path.join(binDir, entry));
  }
  console.log("Saved qpdf Windows sidecar and runtime DLLs.");
}

function fetchLinux(tmpDir) {
  const isArm64 = process.arch === "arm64";
  const triple = isArm64 ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu";
  const zipName = isArm64
    ? `qpdf-${QPDF_VERSION}-bin-linux-aarch64.zip`
    : `qpdf-${QPDF_VERSION}-bin-linux-x86_64.zip`;
  const destBin = path.join(binDir, `qpdf-${triple}`);
  const resLibDir = path.join(rootDir, "src-tauri", "resources", "qpdf-linux-lib");
  fs.mkdirSync(resLibDir, { recursive: true });

  if (fs.existsSync(destBin) && fs.existsSync(path.join(resLibDir, "libqpdf.so.30"))) {
    console.log(`Already present: Linux qpdf sidecar (${triple}) and shared libraries`);
    return;
  }

  const zipPath = path.join(tmpDir, zipName);
  const extractDir = path.join(tmpDir, triple);
  fs.mkdirSync(extractDir, { recursive: true });

  downloadFile(`${BASE_URL}/${zipName}`, zipPath);
  execFileSync("unzip", ["-q", zipPath, "-d", extractDir], { stdio: "inherit" });

  const srcBin = path.join(extractDir, "bin", "qpdf");
  const srcLibDir = path.join(extractDir, "lib");
  if (!fs.existsSync(srcBin) || !fs.existsSync(srcLibDir)) {
    throw new Error(`Unexpected archive layout in ${zipName}`);
  }

  fs.copyFileSync(srcBin, destBin);
  fs.chmodSync(destBin, 0o755);

  // Copy shared libs as regular dereferenced files so .deb and .AppImage never hit broken symlinks
  for (const entry of fs.readdirSync(srcLibDir)) {
    const srcPath = path.join(srcLibDir, entry);
    const destPath = path.join(resLibDir, entry);
    const stat = fs.lstatSync(srcPath);
    if (stat.isSymbolicLink()) {
      const resolved = fs.realpathSync(srcPath);
      fs.copyFileSync(resolved, destPath);
    } else if (stat.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    } else {
      continue;
    }
    fs.chmodSync(destPath, 0o755);
  }

  // Guard against zip tools storing libqpdf.so.30 as a small symlink-target text file
  const sonamePath = path.join(resLibDir, "libqpdf.so.30");
  const realLibPath = path.join(
    resLibDir,
    `libqpdf.so.30.${QPDF_VERSION.split(".").slice(1).join(".")}`
  );
  const fullLibPath = path.join(resLibDir, `libqpdf.so.${QPDF_VERSION.replace(/^(\d+)/, "30")}`);
  const versionedLib = fs.existsSync(fullLibPath)
    ? fullLibPath
    : fs.existsSync(realLibPath)
      ? realLibPath
      : null;
  if (versionedLib && (!fs.existsSync(sonamePath) || fs.statSync(sonamePath).size < 1024)) {
    fs.copyFileSync(versionedLib, sonamePath);
    fs.chmodSync(sonamePath, 0o755);
  }

  console.log(`Saved qpdf Linux sidecar (${triple}) and bundled shared libraries.`);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "benchshelf-qpdf-"));
try {
  if (process.platform === "darwin") {
    fetchMacos(tmpDir);
  } else if (process.platform === "win32") {
    fetchWindows(tmpDir);
  } else if (process.platform === "linux") {
    fetchLinux(tmpDir);
  } else {
    throw new Error(`Unsupported platform for qpdf fetch: ${process.platform} ${process.arch}`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
