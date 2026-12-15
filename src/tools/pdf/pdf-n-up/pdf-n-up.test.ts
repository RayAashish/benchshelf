import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { arrangePdfNUp } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF N Up", () => {
  it("packs multiple source pages onto fewer sheets accurately", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    for (let i = 0; i < 6; i++) doc.addPage([400, 600]);
    const bytes = new Uint8Array(await doc.save());
    const twoUp = await arrangePdfNUp(bytes, 2);
    expect(twoUp.pageCount).toBe(3);
    const fourUp = await arrangePdfNUp(bytes, 4);
    expect(fourUp.pageCount).toBe(2);
  });

  it("rejects empty files safely", async () => {
    await expect(arrangePdfNUp(new Uint8Array([]), 2)).rejects.toThrow();
  });
});
