import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { computeTextDiff } from "../../../core/engines/diffEngine";
import { extractPdfText } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

describe("PDF Compare", () => {
  it("extracts text from two PDFs and computes accurate line diffs", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const a = await PDFDocument.create();
    const b = await PDFDocument.create();
    const fa = await a.embedFont(StandardFonts.Helvetica);
    const fb = await b.embedFont(StandardFonts.Helvetica);
    a.addPage([400, 400]).drawText("Contract clause one.", { x: 40, y: 300, size: 12, font: fa });
    b.addPage([400, 400]).drawText("Contract clause two.", { x: 40, y: 300, size: 12, font: fb });

    const ta = await extractPdfText(new Uint8Array(await a.save()));
    const tb = await extractPdfText(new Uint8Array(await b.save()));
    const diff = computeTextDiff(ta.fullText, tb.fullText, "lines");
    expect(diff.identical).toBe(false);
    expect(diff.addedCount).toBeGreaterThan(0);
  });

  it("rejects empty files safely", async () => {
    await expect(extractPdfText(new Uint8Array([]))).rejects.toThrow();
  });
});
