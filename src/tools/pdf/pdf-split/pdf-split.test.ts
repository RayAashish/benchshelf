import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { parsePageRanges, splitPdfBuffer } from "../../../core/engines/pdfEngine";
import { extractZipArchive } from "../../../core/engines/zipEngine";
import { tool } from "./index";

const samplePdfPath = path.join(process.cwd(), "tests/fixtures/sample.pdf");

describe("pdf/pdf-split", () => {
  it("parses page ranges and extracts selected pages", async () => {
    expect(tool.id).toBe("pdf-split");
    expect(parsePageRanges("1-2, 4", 5)).toEqual([0, 1, 3]);

    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    const single = await splitPdfBuffer(pdfBytes, "ranges", "2");
    expect(single.isZip).toBe(false);
    expect(single.pageCount).toBe(1);
    const doc = await PDFDocument.load(single.outputBytes);
    expect(doc.getPageCount()).toBe(1);

    const all = await splitPdfBuffer(pdfBytes, "all");
    expect(all.isZip).toBe(true);
    expect(all.fileCount).toBe(2);
    const entries = await extractZipArchive(all.outputBytes);
    expect(entries.map((e) => e.name)).toEqual(["page-001.pdf", "page-002.pdf"]);
  });

  it("rejects out-of-bounds ranges and invalid PDFs", async () => {
    expect(() => parsePageRanges("1-9", 2)).toThrow();
    expect(() => parsePageRanges("", 2)).toThrow();
    await expect(splitPdfBuffer(new Uint8Array(), "all")).rejects.toThrow();
  });
});
