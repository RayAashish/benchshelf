import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { interleaveTwoPdfs } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Interleave", () => {
  it("alternates pages from two PDFs with optional reversal", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const a = await PDFDocument.create();
    a.addPage([100, 100]);
    a.addPage([102, 100]);
    const b = await PDFDocument.create();
    b.addPage([202, 100]);
    b.addPage([200, 100]);

    const res = await interleaveTwoPdfs(
      new Uint8Array(await a.save()),
      new Uint8Array(await b.save()),
      true
    );
    expect(res.pageCount).toBe(4);
    const out = await PDFDocument.load(res.bytes);
    expect(out.getPage(0).getWidth()).toBe(100);
    expect(out.getPage(1).getWidth()).toBe(200);
    expect(out.getPage(2).getWidth()).toBe(102);
    expect(out.getPage(3).getWidth()).toBe(202);
  });

  it("rejects empty files safely", async () => {
    await expect(interleaveTwoPdfs(new Uint8Array([]), new Uint8Array([]))).rejects.toThrow();
  });
});
