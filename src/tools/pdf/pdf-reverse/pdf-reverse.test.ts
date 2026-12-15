import fs from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { reversePdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("Reverse PDF Pages", () => {
  it("reverses multi-page PDFs cleanly preserving page count", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.addPage([400, 400]);
    const bytes = new Uint8Array(await doc.save());
    const out = await reversePdfPages(bytes);
    expect(out.pageCount).toBe(2);
    const reloaded = await PDFDocument.load(out.bytes);
    expect(reloaded.getPage(0).getWidth()).toBe(400);
  });

  it("handles sample.pdf and rejects corrupt inputs", async () => {
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const out = await reversePdfPages(new Uint8Array(sample));
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    await expect(reversePdfPages(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });
});
