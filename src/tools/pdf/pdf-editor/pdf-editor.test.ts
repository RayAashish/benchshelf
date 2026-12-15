import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { applyPdfEditPipeline, tool } from "./index";

describe("PDF Editor", () => {
  it("executes chained delete, rotate, stamp, watermark, and metadata edits cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = await PDFDocument.create();
    pdf.addPage([400, 600]);
    pdf.addPage([400, 600]);
    pdf.setAuthor("Private User");
    const raw = new Uint8Array(await pdf.save());
    const res = await applyPdfEditPipeline(raw, {
      deleteRange: "2",
      rotateAngle: 90,
      stampText: "Reviewed",
      watermarkText: "COPY",
      clearMetadata: true,
    });
    expect(res.pageCount).toBe(1);
    const check = await PDFDocument.load(res.bytes);
    expect(check.getAuthor() || "").toBe("");
    expect(check.getPage(0).getRotation().angle).toBe(90);
  });

  it("rejects corrupt PDF inputs safely", async () => {
    await expect(
      applyPdfEditPipeline(new Uint8Array([1, 2]), { clearMetadata: true })
    ).rejects.toThrow();
  });
});
