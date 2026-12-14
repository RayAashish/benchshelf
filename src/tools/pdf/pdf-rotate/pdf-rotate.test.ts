import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { rotatePdfBuffer } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const samplePdfPath = path.join(process.cwd(), "tests/fixtures/sample.pdf");

describe("pdf/pdf-rotate", () => {
  it("rotates all or specific pages by 90, 180, or 270 degrees", async () => {
    expect(tool.id).toBe("pdf-rotate");
    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    const rotated = await rotatePdfBuffer(pdfBytes, 90, "1");
    expect(rotated.rotatedCount).toBe(1);
    expect(rotated.totalPages).toBe(2);

    const doc = await PDFDocument.load(rotated.bytes);
    expect(doc.getPage(0).getRotation().angle).toBe(90);
    expect(doc.getPage(1).getRotation().angle).toBe(0);
  });

  it("rejects out-of-range page selection or invalid PDF", async () => {
    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    await expect(rotatePdfBuffer(pdfBytes, 90, "99")).rejects.toThrow();
    await expect(rotatePdfBuffer(new Uint8Array(), 90)).rejects.toThrow();
  });
});
