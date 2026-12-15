import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertPptxToPdf } from "../../../core/engines/documentToPdfEngine";
import { tool } from "./index";

describe("PowerPoint to PDF", () => {
  it("converts tests/fixtures/sample.pptx slides into landscape PDF pages", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pptx = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pptx"));
    const out = await convertPptxToPdf(new Uint8Array(pptx));
    expect(out.slideCount).toBeGreaterThanOrEqual(1);
    expect(out.pageCount).toBe(out.slideCount);
    expect(new TextDecoder().decode(out.bytes.subarray(0, 5))).toBe("%PDF-");
  });

  it("rejects empty or invalid bytes cleanly", async () => {
    await expect(convertPptxToPdf(new Uint8Array([]))).rejects.toThrow();
    await expect(convertPptxToPdf(new Uint8Array([9, 8, 7]))).rejects.toThrow();
  });
});
