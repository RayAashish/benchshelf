import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { annotateSignOrRedactPdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("Redact PDF (secure)", () => {
  it("draws opaque black redaction rectangles over chosen pages", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = await PDFDocument.create();
    pdf.addPage([595, 842]);
    const raw = new Uint8Array(await pdf.save());
    const out = await annotateSignOrRedactPdf(raw, [
      { type: "redact", pageOneBased: 1, xPt: 50, yPt: 500, widthPt: 200, heightPt: 24 },
    ]);
    expect(out.pageCount).toBe(1);
    expect(out.bytes.byteLength).toBeGreaterThan(raw.byteLength);
  });

  it("rejects empty files cleanly", async () => {
    await expect(annotateSignOrRedactPdf(new Uint8Array([]), [])).rejects.toThrow();
  });
});
