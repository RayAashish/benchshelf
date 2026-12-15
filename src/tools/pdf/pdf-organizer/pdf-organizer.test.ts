import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { applyOrganizedPages, tool } from "./index";

describe("PDF Organizer", () => {
  it("reorders and rotates individual slots accurately", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const doc = await PDFDocument.create();
    doc.addPage([100, 100]);
    doc.addPage([200, 300]);
    const raw = new Uint8Array(await doc.save());

    const out = await applyOrganizedPages(raw, [
      { sourceIndex: 1, extraRotation: 90 },
      { sourceIndex: 0, extraRotation: 0 },
    ]);
    expect(out.pageCount).toBe(2);
    const reloaded = await PDFDocument.load(out.bytes);
    expect(reloaded.getPage(0).getWidth()).toBe(200);
    expect(reloaded.getPage(0).getRotation().angle).toBe(90);
    expect(reloaded.getPage(1).getWidth()).toBe(100);
  });

  it("rejects empty slot selections cleanly", async () => {
    await expect(
      applyOrganizedPages(new Uint8Array([0x25, 0x50, 0x44, 0x46]), [])
    ).rejects.toThrow();
  });
});
