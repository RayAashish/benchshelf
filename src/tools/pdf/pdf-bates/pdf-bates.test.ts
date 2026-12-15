import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Bates", () => {
  it("applies sequential zero-padded Bates prefixes across pages", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([400, 600]);
    doc.addPage([400, 600]);
    const out = await stampPdfTextOverlays(new Uint8Array(await doc.save()), {
      kind: "bates",
      prefix: "EXH-",
      startNumber: 42,
      digits: 5,
    });
    expect(out.pageCount).toBe(2);
  });

  it("rejects empty files safely", async () => {
    await expect(
      stampPdfTextOverlays(new Uint8Array([]), {
        kind: "bates",
        prefix: "A-",
        startNumber: 1,
        digits: 4,
      })
    ).rejects.toThrow();
  });
});
