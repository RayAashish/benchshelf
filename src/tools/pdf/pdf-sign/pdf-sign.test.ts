import fs from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { annotateSignOrRedactPdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Sign", () => {
  it("embeds PNG signature image onto target PDF page cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = await PDFDocument.create();
    pdf.addPage([595, 842]);
    const rawPdf = new Uint8Array(await pdf.save());
    const sigPng = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"))
    );

    const signed = await annotateSignOrRedactPdf(rawPdf, [
      {
        type: "image",
        pageOneBased: 1,
        xPt: 72,
        yPt: 100,
        widthPt: 140,
        heightPt: 50,
        imageBytes: sigPng,
      },
    ]);
    expect(signed.pageCount).toBe(1);
    expect(signed.bytes.byteLength).toBeGreaterThan(rawPdf.byteLength);
  });

  it("rejects non-PDF input safely", async () => {
    await expect(annotateSignOrRedactPdf(new Uint8Array([1, 2]), [])).rejects.toThrow();
  });
});
