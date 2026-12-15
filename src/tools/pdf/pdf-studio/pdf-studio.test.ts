import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { inspectPdfDeep, stripPdfMetadata } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Studio", () => {
  it("inspects and cleans sample.pdf cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"))
    );
    const info = await inspectPdfDeep(pdf);
    expect(info.pageCount).toBeGreaterThanOrEqual(1);
    const clean = await stripPdfMetadata(pdf);
    expect(clean.pageCount).toBe(info.pageCount);
  });

  it("rejects empty files safely", async () => {
    await expect(inspectPdfDeep(new Uint8Array([]))).rejects.toThrow();
  });
});
