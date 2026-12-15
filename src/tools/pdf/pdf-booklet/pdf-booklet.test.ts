import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { computeBookletPageOrder, createPdfBooklet } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Booklet", () => {
  it("computes classic 4-page signature order accurately", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(computeBookletPageOrder(4)).toEqual([3, 0, 1, 2]);
    expect(computeBookletPageOrder(3)).toEqual([null, 0, 1, 2]);

    const doc = await PDFDocument.create();
    for (let i = 0; i < 4; i++) doc.addPage([400, 600]);
    const out = await createPdfBooklet(new Uint8Array(await doc.save()));
    expect(out.pageCount).toBe(2);
  });

  it("rejects corrupt PDFs safely", async () => {
    await expect(createPdfBooklet(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });
});
