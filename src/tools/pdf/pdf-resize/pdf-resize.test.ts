import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { cropOrResizePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Resize", () => {
  it("scales mixed PDF pages accurately to A4 dimensions", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([800, 600]);
    const bytes = new Uint8Array(await doc.save());
    const out = await cropOrResizePdfPages(bytes, {
      kind: "resize",
      targetWidthPt: 595.28,
      targetHeightPt: 841.89,
    });
    const loaded = await PDFDocument.load(out.bytes);
    expect(Math.round(loaded.getPage(0).getWidth())).toBe(595);
    expect(Math.round(loaded.getPage(0).getHeight())).toBe(842);
  });

  it("rejects empty PDF files safely", async () => {
    await expect(
      cropOrResizePdfPages(new Uint8Array([]), {
        kind: "resize",
        targetWidthPt: 595,
        targetHeightPt: 842,
      })
    ).rejects.toThrow();
  });
});
