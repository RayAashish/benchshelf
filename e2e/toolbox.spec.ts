import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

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
    await page.getByRole("button", { name: "Theme settings" }).click();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    const darkAxe = await new AxeBuilder({ page }).analyze();
    expect(darkAxe.violations).toEqual([]);

    // Switch back to Light
    await page.getByRole("button", { name: "Theme settings" }).click();
    await page.getByRole("menuitemradio", { name: "Light" }).click();

    // Planned tools hidden by default in search
    const searchInput = page.getByRole("searchbox", { name: "Search tools" });
    await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
    await expect(searchInput).toBeFocused();
    await searchInput.fill("cover letter");
    await expect(page.getByText(/No tools matched/i)).toBeVisible();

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
    await page.getByRole("button", { name: "Compress" }).click();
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
    await page.getByRole("button", { name: "Compress video" }).click();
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
