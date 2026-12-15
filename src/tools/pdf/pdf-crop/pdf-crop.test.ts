import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { cropOrResizePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Crop", () => {
  it("trims visible CropBox inward accurately", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([400, 600]);
    const bytes = new Uint8Array(await doc.save());
    const out = await cropOrResizePdfPages(bytes, {
      kind: "crop",
      marginLeftPt: 20,
      marginRightPt: 20,
      marginTopPt: 30,
      marginBottomPt: 30,
    });
    const loaded = await PDFDocument.load(out.bytes);
    const box = loaded.getPage(0).getCropBox();
    expect(box.width).toBe(360);
    expect(box.height).toBe(540);
  });

  it("rejects empty files safely", async () => {
    await expect(
      cropOrResizePdfPages(new Uint8Array([]), {
        kind: "crop",
        marginLeftPt: 10,
        marginRightPt: 10,
        marginTopPt: 10,
        marginBottomPt: 10,
      })
    ).rejects.toThrow();
  });
});
