#!/usr/bin/env node
/**
 * Downloads official Apache-2.0 macOS qpdf binaries (arm64 + x86_64) into:
 *   - src-tauri/binaries/qpdf-<triple>
 *   - src-tauri/resources/lib/libqpdf.30.dylib (universal fat binary via lipo)
 * Patches @rpath on each binary so qpdf runs cleanly in both cargo test and Benchshelf.app.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const QPDF_VERSION = "12.4.3";
const BASE_URL = `https://github.com/qpdf/qpdf/releases/download/v${QPDF_VERSION}`;

const TARGETS = [
  {
    triple: "aarch64-apple-darwin",
    zipName: `qpdf-${QPDF_VERSION}-bin-macos-arm64.zip`,
  },
  {
    triple: "x86_64-apple-darwin",
    zipName: `qpdf-${QPDF_VERSION}-bin-macos-x86_64.zip`,
  },
];

if (process.platform !== "darwin") {
  console.log("Skipping macOS qpdf download on non-macOS host.");
  process.exit(0);
}

const rootDir = process.cwd();
const binDir = path.join(rootDir, "src-tauri", "binaries");
const resLibDir = path.join(rootDir, "src-tauri", "resources", "lib");
const universalDylib = path.join(resLibDir, "libqpdf.30.dylib");

fs.mkdirSync(binDir, { recursive: true });
fs.mkdirSync(resLibDir, { recursive: true });

const allPresent =
  fs.existsSync(universalDylib) &&
  TARGETS.every((t) => fs.existsSync(path.join(binDir, `qpdf-${t.triple}`)));

if (allPresent) {
  console.log("Already present: macOS qpdf sidecars and universal libqpdf.30.dylib");
  process.exit(0);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "benchshelf-qpdf-"));
try {
  const archDylibs = [];

  for (const target of TARGETS) {
    const zipPath = path.join(tmpDir, target.zipName);
    const extractDir = path.join(tmpDir, target.triple);
    fs.mkdirSync(extractDir, { recursive: true });

    const url = `${BASE_URL}/${target.zipName}`;
    console.log(`Downloading ${url}...`);
    execFileSync("curl", ["-fL", "--retry", "3", "-o", zipPath, url], { stdio: "inherit" });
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
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
