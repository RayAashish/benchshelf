import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { deletePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("Delete PDF Pages", () => {
  it("removes specified ranges cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.addPage([300, 300]);
    doc.addPage([400, 400]);
    const bytes = new Uint8Array(await doc.save());
    const out = await deletePdfPages(bytes, "2");
    expect(out.pageCount).toBe(2);
    const check = await PDFDocument.load(out.bytes);
    expect(check.getPage(1).getWidth()).toBe(400);
  });

  it("rejects deleting all pages or empty bytes", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const bytes = new Uint8Array(await doc.save());
    await expect(deletePdfPages(bytes, "1")).rejects.toThrow();
    await expect(deletePdfPages(new Uint8Array([]), "1")).rejects.toThrow();
  });
});
