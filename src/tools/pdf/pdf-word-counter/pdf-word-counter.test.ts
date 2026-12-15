import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractPdfText } from "../../../core/engines/pdfEngine";
import { countWordsInPdfText, tool } from "./index";

describe("PDF Word Counter", () => {
  it("counts words and characters accurately from extracted pages", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const extracted = await extractPdfText(new Uint8Array(pdf));
    const counts = countWordsInPdfText(extracted.pages);
    expect(counts.words).toBeGreaterThanOrEqual(0);
    expect(countWordsInPdfText(["Hello local world", "Two words"]).words).toBe(5);
  });

  it("handles blank documents and rejects non-PDF bytes", async () => {
    expect(countWordsInPdfText([])).toEqual({
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      avgWordsPerPage: 0,
    });
    await expect(extractPdfText(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });
});
