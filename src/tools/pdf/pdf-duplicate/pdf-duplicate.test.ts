import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { duplicatePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Duplicate", () => {
  it("repeats pages either per-page or whole-document", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.addPage([300, 300]);
    const bytes = new Uint8Array(await doc.save());

    const each = await duplicatePdfPages(bytes, 3, "each-page");
    expect(each.pageCount).toBe(6);
    const check = await PDFDocument.load(each.bytes);
    expect(check.getPage(0).getWidth()).toBe(200);
    expect(check.getPage(2).getWidth()).toBe(200);
    expect(check.getPage(3).getWidth()).toBe(300);
  });

  it("rejects invalid bytes cleanly", async () => {
    await expect(duplicatePdfPages(new Uint8Array([]), 2)).rejects.toThrow();
  });
});
