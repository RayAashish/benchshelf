import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { imagesToPdfBuffers } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("pdf/images-to-pdf", () => {
  it("combines real PNG and JPG fixtures into a multi-page PDF", async () => {
    expect(tool.id).toBe("images-to-pdf");
    const png = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.png")));
    const jpg = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.jpg")));

    const out = await imagesToPdfBuffers(
      [
        { bytes: png, name: "sample.png" },
        { bytes: jpg, name: "sample.jpg" },
      ],
      "a4"
    );
    expect(out.pageCount).toBe(2);
    const doc = await PDFDocument.load(out.bytes);
    expect(doc.getPageCount()).toBe(2);
    expect(Math.round(doc.getPage(0).getWidth())).toBe(595);
    expect(Math.round(doc.getPage(0).getHeight())).toBe(842);

    const letter = await imagesToPdfBuffers([{ bytes: png, name: "sample.png" }], {
      pageSize: "letter",
      marginMm: 20,
      maxBytes: 25 * 1024,
    });
    expect(letter.bytes.byteLength).toBeLessThanOrEqual(25 * 1024);
    const letterDoc = await PDFDocument.load(letter.bytes);
    expect(Math.round(letterDoc.getPage(0).getWidth())).toBe(612);
    expect(Math.round(letterDoc.getPage(0).getHeight())).toBe(792);
  });

  it("rejects empty list or corrupt image data", async () => {
    await expect(imagesToPdfBuffers([], "fit")).rejects.toThrow();
    await expect(
      imagesToPdfBuffers([{ bytes: new Uint8Array([1, 2, 3]), name: "bad.jpg" }], "fit")
    ).rejects.toThrow();
  });
});
