import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertPdfBytes } from "../../../core/engines/pdfEngine";
import { renderSinglePdfPageScreenshot, tool } from "./index";

describe("PDF Screenshot", () => {
  it("validates fixture PDF bytes and satisfies tool contract", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"))
    );
    expect(() => assertPdfBytes(pdf)).not.toThrow();
  });

  it("rejects empty or invalid PDF bytes safely", async () => {
    await expect(renderSinglePdfPageScreenshot(new Uint8Array([]), 1, 2)).rejects.toThrow();
  });
});
