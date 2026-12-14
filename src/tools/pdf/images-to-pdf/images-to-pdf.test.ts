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
  });

  it("rejects empty list or corrupt image data", async () => {
    await expect(imagesToPdfBuffers([], "fit")).rejects.toThrow();
    await expect(
      imagesToPdfBuffers([{ bytes: new Uint8Array([1, 2, 3]), name: "bad.jpg" }], "fit")
    ).rejects.toThrow();
  });
});
