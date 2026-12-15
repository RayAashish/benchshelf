import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const manifest = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "tools-manifest.json"), "utf8")
) as { readyCount: number };

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

async function installOfflineGuard(page: Page): Promise<string[]> {
  const blocked: string[] = [];
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (
      url.startsWith("http://127.0.0.1:4173") ||
      url.startsWith("http://localhost:4173") ||
      url.startsWith("data:") ||
      url.startsWith("blob:")
    ) {
      return route.continue();
    }
    blocked.push(url);
    return route.abort("blockedbyclient");
  });
  return blocked;
}

test.describe("Toolbox offline E2E & accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });
  });
  test("home screen, search shortcut, planned flag, theme switching, and axe checks", async ({
    page,
  }) => {
    const blocked = await installOfflineGuard(page);
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "What would you like to do?" })).toBeVisible();
    await expect(
      page.getByText("Everything works on your computer. Your files are never uploaded.")
    ).toBeVisible();

    // Verify 6 category cards
    for (const title of [
      "Photos",
      "PDF files",
      "Video and audio",
      "Text",
      "Developer",
      "Calculators",
    ]) {
      await expect(page.getByRole("button", { name: new RegExp(title, "i") })).toBeVisible();
    }

    // Axe accessibility check in light mode
    const lightAxe = await new AxeBuilder({ page }).analyze();
    expect(lightAxe.violations).toEqual([]);

    // Switch to Dark theme and verify axe check
    await page.getByRole("button", { name: "Theme: Light / Dark / System" }).click();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);

    // Switch back to Light
    await page.getByRole("button", { name: "Theme: Light / Dark / System" }).click();
    await page.getByRole("menuitemradio", { name: "Light" }).click();

    // Planned tools hidden by default in search
    await page.keyboard.press("Control+k");
    const paletteInput = page.getByRole("searchbox", { name: "Search palette input" });
    await expect(paletteInput).toBeFocused();
    await page.keyboard.press("Escape");

    const searchInput = page.getByRole("searchbox", { name: "Search tools" });
    await searchInput.fill("zzzznonexistentxyz");
    await expect(page.getByText(/No tool found for/i)).toBeVisible();

    await page.getByRole("button", { name: "Clear search" }).click();

    // Planned tools revealed when ?showPlanned=1
    await page.goto("/?showPlanned=1");
    await page.getByRole("searchbox", { name: "Search tools" }).fill("cover letter");
    await expect(page.getByText("Cover Letter Layout", { exact: true })).toBeVisible();

    expect(blocked).toEqual([]);
  });

  test("drop-zone routes PNG file to matching image tools and carries file into Compress image", async ({
    page,
  }) => {
    const blocked = await installOfflineGuard(page);
    await page.goto("/");

    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.png"));
    await expect(page.getByRole("heading", { name: "Tools for this file" })).toBeVisible();

    const list = page.getByTestId("dropped-tools-list");
    await expect(list.getByText("Compress image")).toBeVisible();
    await expect(list.getByText("PNG to JPG")).toBeVisible();
    await expect(list.getByText("Merge PDF")).toHaveCount(0);

    await list.getByText("Compress image").click();
    await expect(page.getByRole("heading", { name: "Compress image" })).toBeVisible();
    await expect(page.getByText("sample.png")).toBeVisible();

    const toolAxe = await new AxeBuilder({ page }).analyze();
    expect(toolAxe.violations).toEqual([]);

    expect(blocked).toEqual([]);
  });

  test("full flow for images, pdf, media, files, and security categories", async ({ page }) => {
    const blocked = await installOfflineGuard(page);

    // 1. Images: image-compress
    await page.goto("/#/tool/image-compress");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.png"));
    await page.getByRole("radio", { name: "Smallest" }).click();
    await page.getByRole("button", { name: "Compress", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Done.");
    await expect(page.getByRole("button", { name: "Save" })).toBeVisible();

    // 2. PDF: pdf-merge
    await page.goto("/#/tool/pdf-merge");
    await page
      .locator('input[type="file"]')
      .setInputFiles([path.join(fixturesDir, "sample.pdf"), path.join(fixturesDir, "sample.pdf")]);
    await page.getByRole("button", { name: "Merge PDFs" }).click();
    await expect(page.getByRole("status")).toContainText("Merged 2 files (4 pages)");

    // 3. Media: video-compress
    await page.goto("/#/tool/video-compress");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.mp4"));
    await page.getByRole("radio", { name: "Smallest" }).click();
    await page.getByRole("button", { name: "Compress video", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Done.");

    // 4. Files: zip-extract
    await page.goto("/#/tool/zip-extract");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.zip"));
    await page.getByRole("button", { name: "Open ZIP" }).click();
    await expect(page.getByText("readme.txt")).toBeVisible();
    await expect(page.getByText("data/sample.json")).toBeVisible();

    // 5. Security: password
    await page.goto("/#/tool/password");
    await page.getByRole("radio", { name: "24 chars" }).click();
    const pwText = await page.getByTestId("generated-password").innerText();
    expect(pwText.trim()).toHaveLength(24);

    expect(blocked).toEqual([]);
  });

  test("full flow for data, developer, text, design, utilities, business, and career categories", async ({
    page,
  }) => {
    const blocked = await installOfflineGuard(page);

    // 6. Data: csv-json
    await page.goto("/#/tool/csv-json");
    await page.locator("#csv-json-input").fill("name,role\nAda,Engineer");
    await page.getByRole("button", { name: "Convert to JSON" }).click();
    await expect(page.getByRole("status")).toContainText("Converted 1 row");

    // 7. Developer: json-formatter
    await page.goto("/#/tool/json-formatter");
    await page.locator("#json-formatter-input").fill('{"a":1,"b":2}');
    await page.getByRole("button", { name: "Format JSON" }).click();
    await expect(page.getByRole("status")).toContainText("Valid JSON");

    // 8. Text: word-count
    await page.goto("/#/tool/word-count");
    await page.locator("#word-count-input").fill("Simple calm local tools");
    await expect(page.getByText("4", { exact: true }).first()).toBeVisible();

    // 9. Design: color
    await page.goto("/#/tool/color");
    await page.getByLabel("Color value (HEX, RGB, or HSL)").fill("#2F5BEA");
    await expect(page.getByText("rgb(47, 91, 234)")).toBeVisible();

    // 10. Utilities: percentage-calculator
    await page.goto("/#/tool/percentage-calculator");
    await page.locator("#pct-a").fill("20");
    await page.locator("#pct-b").fill("150");
    await expect(page.getByRole("status")).toContainText("20% of 150 is 30");

    // 11. Business: invoice-generator
    await page.goto("/#/tool/invoice-generator");
    await page.getByRole("button", { name: "Create Invoice PDF" }).click();
    await expect(page.getByRole("status")).toContainText("Invoice #INV-001 PDF ready");

    // 12. Career: resume
    await page.goto("/#/tool/resume");
    await page.getByRole("button", { name: "Export Résumé PDF" }).click();
    await expect(page.getByRole("status")).toContainText("Clean ATS-friendly résumé PDF ready");

    expect(blocked).toEqual([]);
  });
});

test.describe("Benchshelf Round 2 UX, privacy, pinning, Command Palette, and Section 8 forms", () => {
  test("walks Welcome tour, verifies header chip & Privacy/About/Help/Settings, and runs axe checks", async ({
    page,
  }) => {
    const blocked: string[] = [];
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (
        url.startsWith("http://127.0.0.1") ||
        url.startsWith("http://localhost") ||
        url.startsWith("data:") ||
        url.startsWith("blob:")
      ) {
        return route.continue();
      }
      blocked.push(url);
      return route.abort();
    });

    await page.goto("/#/");
    await expect(page.getByTestId("welcome-modal")).toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(
      page.getByText("Your file → this computer → your result. Nothing in between.")
    ).toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Start using Benchshelf" }).click();
    await expect(page.getByTestId("welcome-modal")).not.toBeVisible();

    await expect(page.getByTestId("home-tool-count")).toContainText(
      `${manifest.readyCount} tools, all on your computer`
    );
    await expect(page.getByTestId("header-privacy-chip")).toContainText("On your computer");

    await page.getByTestId("header-privacy-chip").click();
    await page.getByRole("button", { name: "Learn more" }).click();
    await expect(page.getByRole("heading", { name: "100% on your computer" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "How to check this yourself" })).toBeVisible();

    const privacyAxe = await new AxeBuilder({ page }).analyze();
    expect(privacyAxe.violations).toEqual([]);

    await page.getByRole("button", { name: "Help" }).click();
    await expect(page.getByRole("heading", { name: "Help & tool guides" })).toBeVisible();
    await page.getByRole("button", { name: "About Benchshelf" }).click();
    await expect(page.getByRole("heading", { name: "What is Benchshelf?" })).toBeVisible();

    await page.getByRole("button", { name: "Settings" }).click();
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your data" })).toBeVisible();

    expect(blocked).toEqual([]);
  });

  test("opens Cmd+K palette with typo query, pins tool to Home, and runs form resize & offline OCR", async ({
    page,
  }) => {
    const blocked: string[] = [];
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (
        url.startsWith("http://127.0.0.1") ||
        url.startsWith("http://localhost") ||
        url.startsWith("data:") ||
        url.startsWith("blob:")
      ) {
        return route.continue();
      }
      blocked.push(url);
      return route.abort();
    });

    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });

    await page.goto("/#/");
    await page.locator("h1").click();
    await page.keyboard.press("Control+k");
    await expect(page.getByTestId("command-palette")).toBeVisible();
    await page.getByRole("searchbox", { name: "Search palette input" }).fill("compres imge");
    await expect(page.getByTestId("command-palette")).toContainText("Compress image");
    await page.keyboard.press("Escape");

    // Verify exact pixel sizing (35x45 mm @ 300 DPI -> 413x531 px) via real Chromium canvas
    await page.goto("/#/tool/image-resize-exact");
    await expect(page.getByTestId("tool-privacy-line")).toContainText(
      "Your file stays on this computer."
    );
    await page.getByRole("button", { name: /Pin Resize to exact size/i }).click();
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.png"));
    await page.getByLabel("Keep original proportions (lock aspect ratio)").uncheck();
    await page.getByRole("radio", { name: "mm" }).click();
    await page.locator("#exact-w").fill("35");
    await page.locator("#exact-h").fill("45");
    await page.getByRole("button", { name: "Resize photo" }).click();
    await expect(page.getByRole("status")).toContainText("Done. 413 × 531 px @ 300 DPI");

    // Verify target KB image compression under limit using real Chromium canvas
    await page.goto("/#/tool/image-compress-to-size");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.jpg"));
    await page.getByRole("button", { name: /^Compress to /i }).click();
    await expect(page.getByRole("status")).toContainText("Done.");

    // Verify offline OCR in Chromium worker with zero outbound requests
    await page.goto("/#/tool/ocr-image-to-text");
    await page
      .locator('input[type="file"]')
      .setInputFiles(path.join(fixturesDir, "sample-ocr.png"));
    await page.getByRole("button", { name: "Read text offline" }).click();
    await expect(page.getByLabel("Extracted OCR text")).toContainText(/Benchshelf/i, {
      timeout: 20000,
    });

    // Verify pinned tool shows on Home screen
    await page.goto("/#/");
    await expect(page.getByTestId("pinned-row")).toContainText("Resize to exact size");

    expect(blocked).toEqual([]);
  });

  test("Wave B SVG, image filter, PDF organizer, and Markdown-to-PDF work offline with zero axe violations", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });
    const blocked = await installOfflineGuard(page);
    await page.goto("/#/");
    await expect(
      page.getByText(`${manifest.readyCount} tools, all on your computer`)
    ).toBeVisible();

    // SVG to PNG via Try an example
    await page.goto("/#/tool/svg-to-png");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Render PNG" }).click();
    await expect(page.getByRole("status")).toContainText("Rendered SVG");

    // Image blur filter on real PNG fixture + Before/After preview
    await page.goto("/#/tool/blur-image");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.png"));
    await page.getByRole("button", { name: "Blur image", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Done. 64 × 64 px");

    // PDF Organizer thumbnail rotation and rebuild + axe audit
    await page.goto("/#/tool/pdf-organizer");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.pdf"));
    await page.getByRole("button", { name: "Rotate page 1" }).click();
    await page.getByRole("button", { name: "Save organized PDF" }).click();
    await expect(page.getByRole("status")).toContainText("Organized 2 pages");
    const orgAxe = await new AxeBuilder({ page }).analyze();
    expect(orgAxe.violations).toEqual([]);

    // Markdown to PDF via Try an example
    await page.goto("/#/tool/markdown-to-pdf");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Create PDF" }).click();
    await expect(page.getByRole("status")).toContainText("Created 1-page PDF");

    expect(blocked).toEqual([]);
  });

  test("Wave C audio synth, waveform inspector, video-to-GIF, and recorder UI work offline", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });
    const blocked = await installOfflineGuard(page);

    // Binaural beats WAV synthesis offline
    await page.goto("/#/tool/binaural-beats");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Generate WAV audio" }).click();
    await expect(page.getByRole("status")).toContainText("WAV");

    // Audio waveform inspector on real sample.mp3 fixture
    await page.goto("/#/tool/audio-waveform");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.mp3"));
    await page.getByRole("button", { name: "Draw waveform" }).click();
    await expect(page.getByRole("status")).toContainText("Waveform ready");

    // Video to GIF on real sample.mp4 fixture
    await page.goto("/#/tool/video-to-gif");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.mp4"));
    await page.getByRole("button", { name: "Convert to GIF" }).click();
    await expect(page.getByRole("status")).toContainText("Done.");

    // Recorder calm explicit-click surface + axe audit
    await page.goto("/#/tool/voice-recorder");
    await expect(page.getByRole("button", { name: "Start recording" })).toBeVisible();
    const recAxe = await new AxeBuilder({ page }).analyze();
    expect(recAxe.violations).toEqual([]);

    expect(blocked).toEqual([]);
  });

  test("Wave D data, developer, text tools and AES-256-GCM encryption work offline with zero axe violations", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });
    const blocked = await installOfflineGuard(page);

    // CSV to SQL
    await page.goto("/#/tool/csv-to-sql");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Generate SQL" }).click();
    await expect(page.getByRole("status")).toContainText("Generated SQL schema");

    // JSON to TypeScript
    await page.goto("/#/tool/json-to-typescript");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Generate TypeScript" }).click();
    await expect(page.getByRole("status")).toContainText("Generated TypeScript interfaces");

    // Subnet CIDR Calculator + Axe audit
    await page.goto("/#/tool/subnet-calculator");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Calculate subnet" }).click();
    await expect(page.getByRole("status")).toContainText("Calculated IPv4 subnet");
    const devAxe = await new AxeBuilder({ page }).analyze();
    expect(devAxe.violations).toEqual([]);

    // AES-256-GCM text encryption offline
    await page.goto("/#/tool/encrypt-text");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByLabel("Encryption password").fill("benchshelf-secret-123");
    await page.getByRole("button", { name: "Encrypt text (AES-256-GCM)" }).click();
    await expect(page.getByRole("status")).toContainText("Encrypted with AES-256-GCM");

    // TOTP offline code
    await page.goto("/#/tool/totp-generator");
    await expect(page.getByRole("status")).toContainText("2FA Code:");

    expect(blocked).toEqual([]);
  });

  test("Wave E design, files, career, business, social, and utilities flows work offline with zero axe violations", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });
    const blocked = await installOfflineGuard(page);

    // Contrast checker
    await page.goto("/#/tool/contrast-checker");
    await expect(page.getByText(/Contrast Ratio:/i)).toBeVisible();
    const designAxe = await new AxeBuilder({ page }).analyze();
    expect(designAxe.violations).toEqual([]);

    // Business break-even calculator
    await page.goto("/#/tool/break-even-calculator");
    await expect(page.getByRole("status")).toContainText("Break-even at 80 units");

    // Career keyword matcher
    await page.goto("/#/tool/keyword-match");
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.getByRole("button", { name: "Compare keywords" }).click();
    await expect(page.getByRole("status")).toContainText("keyword overlap");

    // Wi-Fi QR generator offline
    await page.goto("/#/tool/wifi-qr");
    await page.getByRole("button", { name: "Generate QR code" }).click();
    await expect(page.getByRole("status")).toContainText("QR code ready");

    // World clock offline + Axe audit
    await page.goto("/#/tool/world-clock");
    await expect(page.getByText(/Tokyo/i)).toBeVisible();
    const utilAxe = await new AxeBuilder({ page }).analyze();
    expect(utilAxe.violations).toEqual([]);

    expect(blocked).toEqual([]);
  });

  test("Wave F extra offline tools (PDF Form Filler, Expense Splitter, Smart Converter, Flashcards) pass offline with zero axe violations", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    });
    const blocked = await installOfflineGuard(page);

    // Interactive PDF Form Filler using built-in sample AcroForm
    await page.goto("/#/tool/pdf-form-filler");
    await page.getByRole("button", { name: "Try a sample form" }).click();
    await expect(page.getByLabel("full_name")).toBeVisible();
    await page.getByLabel("full_name").fill("Jordan Patel");
    await page.getByRole("button", { name: "Apply and prepare PDF" }).click();
    await expect(page.getByRole("status")).toContainText("Updated 3 field(s)");

    // Currency-free group expense splitter
    await page.goto("/#/tool/expense-splitter");
    await page.getByRole("button", { name: "Run locally" }).click();
    await expect(page.getByRole("status")).toContainText("Equal share: 60 per person");

    // Smart file converter drop/suggest routing
    await page.goto("/#/tool/smart-file-converter");
    await page.locator('input[type="file"]').setInputFiles(path.join(fixturesDir, "sample.jpg"));
    await expect(page.getByText(/Compress image/i)).toBeVisible();

    // Study flashcards interactive card + Axe audit
    await page.goto("/#/tool/flashcard-maker");
    await page.getByRole("button", { name: /HTTP 200/i }).click();
    await expect(
      page.getByRole("button", { name: /BACK \(ANSWER\).*Request succeeded/i })
    ).toBeVisible();
    const flashAxe = await new AxeBuilder({ page }).analyze();
    expect(flashAxe.violations).toEqual([]);

    expect(blocked).toEqual([]);
  });
});
