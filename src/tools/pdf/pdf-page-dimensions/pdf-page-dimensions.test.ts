import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectPdfDeep } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Page Dimensions", () => {
  it("inspects sample.pdf accurately and meets contract", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const info = await inspectPdfDeep(new Uint8Array(pdf));
    expect(info.pageCount).toBeGreaterThanOrEqual(1);
    expect(info.version).toMatch(/^\d\.\d$/);
  });

  it("rejects empty or non-PDF bytes cleanly", async () => {
    await expect(inspectPdfDeep(new Uint8Array([]))).rejects.toThrow();
    await expect(inspectPdfDeep(new Uint8Array([1, 2, 3, 4]))).rejects.toThrow();
  });
});
