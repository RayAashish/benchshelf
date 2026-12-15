import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { cropOrResizePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Margins", () => {
  it("expands page dimensions evenly with clean margins", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([400, 400]);
    const bytes = new Uint8Array(await doc.save());
    const out = await cropOrResizePdfPages(bytes, {
      kind: "margins",
      padLeftPt: 25,
      padRightPt: 25,
      padTopPt: 25,
      padBottomPt: 25,
    });
    const loaded = await PDFDocument.load(out.bytes);
    expect(loaded.getPage(0).getWidth()).toBe(450);
    expect(loaded.getPage(0).getHeight()).toBe(450);
  });

  it("rejects empty PDF files safely", async () => {
    await expect(
      cropOrResizePdfPages(new Uint8Array([]), {
        kind: "margins",
        padLeftPt: 10,
        padRightPt: 10,
        padTopPt: 10,
        padBottomPt: 10,
      })
    ).rejects.toThrow();
  });
});
