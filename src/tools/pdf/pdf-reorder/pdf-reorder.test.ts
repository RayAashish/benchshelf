import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { rebuildPdfPageOrder } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Reorder", () => {
  it("reorders pages into arbitrary custom sequences", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    doc.addPage([200, 200]);
    doc.addPage([300, 300]);
    const bytes = new Uint8Array(await doc.save());
    const out = await rebuildPdfPageOrder(bytes, [2, 0, 1]);
    const check = await PDFDocument.load(out.bytes);
    expect(check.getPage(0).getWidth()).toBe(300);
    expect(check.getPage(1).getWidth()).toBe(100);
    expect(check.getPage(2).getWidth()).toBe(200);
  });

  it("rejects out-of-bounds indices cleanly", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    const bytes = new Uint8Array(await doc.save());
    await expect(rebuildPdfPageOrder(bytes, [5])).rejects.toThrow();
  });
});
