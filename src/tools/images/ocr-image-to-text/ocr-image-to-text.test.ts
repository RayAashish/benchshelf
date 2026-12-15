import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  extractTextFromImageOffline,
  listAvailableOcrLanguages,
} from "../../../core/engines/ocrEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/ocr-image-to-text", () => {
  it("exports valid metadata, guide, and bundled eng language", async () => {
    expect(tool.id).toBe("ocr-image-to-text");
    expect(tool.featuredGroup).toBe("forms");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const langs = await listAvailableOcrLanguages();
    expect(langs).toContain("eng");
  });

  it("extracts readable English text from real sample-ocr.png completely offline", async () => {
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample-ocr.png")));
    const res = await extractTextFromImageOffline(png, { language: "eng" });
    expect(res.text.toLowerCase()).toContain("benchshelf");
    expect(res.confidence).toBeGreaterThanOrEqual(60);

    await expect(extractTextFromImageOffline(new Uint8Array())).rejects.toThrow();
  });
});
