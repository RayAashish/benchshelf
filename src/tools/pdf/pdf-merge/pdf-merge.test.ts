import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { mergePdfBuffers } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const samplePdfPath = path.join(process.cwd(), "tests/fixtures/sample.pdf");

describe("pdf/pdf-merge", () => {
  it("merges multiple PDFs into one document with combined pages", async () => {
    expect(tool.id).toBe("pdf-merge");
    expect(tool.status).toBe("ready");

    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    const merged = await mergePdfBuffers([pdfBytes, pdfBytes]);
    expect(merged.pageCount).toBe(4);
    const loaded = await PDFDocument.load(merged.bytes);
    expect(loaded.getPageCount()).toBe(4);
  });

  it("rejects fewer than two PDFs or invalid PDF bytes", async () => {
    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    await expect(mergePdfBuffers([pdfBytes])).rejects.toThrow();
    await expect(
      mergePdfBuffers([pdfBytes, new TextEncoder().encode("not a pdf")])
    ).rejects.toThrow();
  });

  it("handles merging 20 copies cleanly", async () => {
    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    const merged = await mergePdfBuffers(Array.from({ length: 20 }, () => pdfBytes));
    expect(merged.pageCount).toBe(40);
  });
});
