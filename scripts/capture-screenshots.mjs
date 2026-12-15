#!/usr/bin/env node
/**
 * Captures reproducible light/dark screenshots of Toolbox into docs/screenshots/
 * from the locally built Vite preview server (zero network access).
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const outDir = path.join(process.cwd(), "docs", "screenshots");
fs.mkdirSync(outDir, { recursive: true });

const preview = spawn(
  "pnpm",
  ["preview", "--port", "4179", "--strictPort", "--host", "127.0.0.1"],
  { stdio: "ignore" }
);

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Preview server did not start in time.");
}

try {
  const url = "http://127.0.0.1:4179";
  await waitForServer(url);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1120, height: 780 } });

  await page.goto(url, { waitUntil: "networkidle" });
  const skipBtn = page.getByRole("button", { name: "Skip" });
  if (await skipBtn.isVisible().catch(() => false)) {
    await skipBtn.click();
  }
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(outDir, "home-light.png") });

  await page.getByRole("button", { name: "Theme: Light / Dark / System" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(outDir, "home-dark.png") });

  await page.getByRole("button", { name: "Theme: Light / Dark / System" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await page.waitForTimeout(100);

  await page.goto(`${url}/#/tool/image-compress`, { waitUntil: "networkidle" });
  await page
    .locator('input[type="file"]')
    .setInputFiles(path.join(process.cwd(), "tests/fixtures/sample.png"));
  await page.getByRole("radio", { name: "Balanced" }).click();
  await page.getByRole("button", { name: "Compress", exact: true }).click();
  await page.getByRole("status").waitFor();
  await page.screenshot({ path: path.join(outDir, "tool-compress.png") });

  await browser.close();
  console.log("Saved screenshots to docs/screenshots/");
} finally {
  preview.kill("SIGTERM");
}
