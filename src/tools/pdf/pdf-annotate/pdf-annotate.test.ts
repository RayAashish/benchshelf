import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { annotateSignOrRedactPdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Annotate", () => {
  it("writes vector text notes and highlights onto PDF pages", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = await PDFDocument.create();
    pdf.addPage([595, 842]);
    const raw = new Uint8Array(await pdf.save());
    const res = await annotateSignOrRedactPdf(raw, [
      { type: "text", pageOneBased: 1, xPt: 72, yPt: 700, text: "Approved" },
      { type: "highlight", pageOneBased: 1, xPt: 70, yPt: 695, widthPt: 100, heightPt: 20 },
    ]);
    expect(res.pageCount).toBe(1);
    expect(res.bytes.byteLength).toBeGreaterThan(raw.byteLength);
  });

  it("rejects corrupt PDF inputs safely", async () => {
    await expect(annotateSignOrRedactPdf(new Uint8Array([]), [])).rejects.toThrow();
  });
});
