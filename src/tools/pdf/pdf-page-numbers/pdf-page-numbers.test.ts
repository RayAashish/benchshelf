import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Page Numbers", () => {
  it("stamps page numbers onto multi-page PDFs cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([400, 600]);
    doc.addPage([400, 600]);
    const out = await stampPdfTextOverlays(new Uint8Array(await doc.save()), {
      kind: "page-numbers",
      format: "page-of-total",
      position: "bottom-center",
    });
    expect(out.pageCount).toBe(2);
    expect(out.bytes.byteLength).toBeGreaterThan(200);
  });

  it("rejects corrupt PDF inputs", async () => {
    await expect(
      stampPdfTextOverlays(new Uint8Array([1, 2]), { kind: "page-numbers" })
    ).rejects.toThrow();
  });
});
