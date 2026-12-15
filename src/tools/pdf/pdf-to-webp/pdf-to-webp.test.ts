import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertPdfBytes, renderPdfToImages } from "../../../core/engines/pdfEngine";
import { tool } from "./index";

describe("PDF To WebP", () => {
  it("validates fixture PDF bytes cleanly and satisfies tool contract", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    expect(() => assertPdfBytes(new Uint8Array(pdf))).not.toThrow();
  });

  it("rejects empty or non-PDF bytes cleanly", async () => {
    await expect(renderPdfToImages(new Uint8Array([]), "webp")).rejects.toThrow();
    await expect(renderPdfToImages(new Uint8Array([1, 2, 3]), "webp")).rejects.toThrow();
  });
});
