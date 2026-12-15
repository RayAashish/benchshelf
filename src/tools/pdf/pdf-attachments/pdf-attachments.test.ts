import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractPdfAttachmentsNative } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Attachments", () => {
  it("validates sample PDFs without crashing and exposes complete guide", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const items = await extractPdfAttachmentsNative(new Uint8Array(pdf));
    expect(Array.isArray(items)).toBe(true);
  });

  it("rejects empty or invalid bytes cleanly", async () => {
    await expect(extractPdfAttachmentsNative(new Uint8Array([]))).rejects.toThrow();
    await expect(extractPdfAttachmentsNative(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });
});
