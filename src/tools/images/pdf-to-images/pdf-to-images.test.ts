import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadPdfDocument, renderPdfToImages } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const fixturesDir = path.join(process.cwd(), "tests", "fixtures");

describe("images/pdf-to-images", () => {
  it("exports metadata and loads sample.pdf cleanly", async () => {
    expect(tool.id).toBe("pdf-to-images");
    expect(tool.category).toBe("images");
    expect(tool.status).toBe("ready");

    const pdfBytes = new Uint8Array(fs.readFileSync(path.join(fixturesDir, "sample.pdf")));
    const doc = await loadPdfDocument(pdfBytes);
    expect(doc.getPageCount()).toBe(2);
  });

  it("rejects empty or invalid PDF bytes", async () => {
    await expect(renderPdfToImages(new Uint8Array(), "png")).rejects.toThrow();
    await expect(renderPdfToImages(new TextEncoder().encode("not a pdf"), "png")).rejects.toThrow();
  });
});
