import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractPdfText } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

const samplePdfPath = path.join(process.cwd(), "tests/fixtures/sample.pdf");

describe("pdf/pdf-to-text", () => {
  it("extracts embedded text across pages from sample.pdf", async () => {
    expect(tool.id).toBe("pdf-to-text");
    const pdfBytes = new Uint8Array(fs.readFileSync(samplePdfPath));
    const extracted = await extractPdfText(pdfBytes);
    expect(extracted.pageCount).toBe(2);
    expect(extracted.fullText).toContain("Toolbox Sample PDF Page One");
    expect(extracted.fullText).toContain("Toolbox Sample PDF Page Two");
  });

  it("rejects empty or invalid PDF bytes", async () => {
    await expect(extractPdfText(new Uint8Array())).rejects.toThrow();
    await expect(extractPdfText(new TextEncoder().encode("not a pdf"))).rejects.toThrow();
  });
});
