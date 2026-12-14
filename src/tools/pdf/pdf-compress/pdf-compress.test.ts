import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { compressPdfBuffer } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const samplePdfPath = path.join(process.cwd(), "tests/fixtures/sample.pdf");

describe("pdf/pdf-compress", () => {
  it("repacks sample.pdf cleanly into a valid PDF", async () => {
    expect(tool.id).toBe("pdf-compress");
    expect(tool.status).toBe("ready");

    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    const compressed = await compressPdfBuffer(pdfBytes, "best");
    expect(compressed.pageCount).toBe(2);
    const reloaded = await PDFDocument.load(compressed.bytes);
    expect(reloaded.getPageCount()).toBe(2);
  });

  it("rejects empty and corrupt PDF inputs", async () => {
    await expect(compressPdfBuffer(new Uint8Array(), "balanced")).rejects.toThrow();
    await expect(
      compressPdfBuffer(new TextEncoder().encode("not pdf"), "smallest")
    ).rejects.toThrow();
  });
});
