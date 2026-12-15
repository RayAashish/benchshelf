import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { extractOddOrEvenPdfPages } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Extract Odd Even", () => {
  it("extracts odd and even page subsets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const doc = await PDFDocument.create();
    [100, 200, 300, 400].forEach((w) => doc.addPage([w, 200]));
    const bytes = new Uint8Array(await doc.save());
    const odd = await extractOddOrEvenPdfPages(bytes, "odd");
    const even = await extractOddOrEvenPdfPages(bytes, "even");
    expect(odd.pageCount).toBe(2);
    expect(even.pageCount).toBe(2);
  });

  it("throws clear message when single-page PDF has no even pages", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const bytes = new Uint8Array(await doc.save());
    await expect(extractOddOrEvenPdfPages(bytes, "even")).rejects.toThrow(/even/i);
  });
});
