import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { rebuildPdfPageOrder } from "../../../core/engines/pdfAdvancedEngine";
import { parsePageRanges } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

describe("PDF Extract", () => {
  it("extracts requested page indices cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.addPage([300, 300]);
    doc.addPage([400, 400]);
    const bytes = new Uint8Array(await doc.save());
    const idx = parsePageRanges("1,3", 3);
    const out = await rebuildPdfPageOrder(bytes, idx);
    expect(out.pageCount).toBe(2);
    const loaded = await PDFDocument.load(out.bytes);
    expect(loaded.getPage(1).getWidth()).toBe(400);
  });

  it("rejects out-of-range page specifications", () => {
    expect(() => parsePageRanges("9", 3)).toThrow();
  });
});
