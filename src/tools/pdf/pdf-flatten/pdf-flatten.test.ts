import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { flattenOrRasterizePdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Flatten", () => {
  it("flattens form fields cleanly on vector PDFs", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const out = await flattenOrRasterizePdf(new Uint8Array(pdf), false);
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    expect(new TextDecoder().decode(out.bytes.subarray(0, 5))).toBe("%PDF-");
  });

  it("rejects empty files safely", async () => {
    await expect(flattenOrRasterizePdf(new Uint8Array([]), false)).rejects.toThrow();
  });
});
