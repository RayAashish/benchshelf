import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { deletePdfPages, detectBlankPdfPageNumbers } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Delete Blank", () => {
  it("identifies blank pages while keeping pages with text", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const p1 = doc.addPage([400, 400]);
    p1.drawText("Important content", { x: 40, y: 300, size: 14, font });
    doc.addPage([400, 400]); // blank page 2
    const bytes = new Uint8Array(await doc.save());
    const blanks = await detectBlankPdfPageNumbers(bytes);
    expect(blanks).toContain(2);
    const cleaned = await deletePdfPages(bytes, blanks.join(","));
    expect(cleaned.pageCount).toBe(1);
  });

  it("rejects corrupt PDF inputs safely", async () => {
    await expect(detectBlankPdfPageNumbers(new Uint8Array([0, 1, 2]))).rejects.toThrow();
  });
});
