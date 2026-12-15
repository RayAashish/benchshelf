import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderPdfToHtmlString } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF To HTML", () => {
  it("converts sample.pdf into valid escaped HTML5 output", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = new Uint8Array(
      fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"))
    );
    const res = await renderPdfToHtmlString(pdf);
    expect(res.pageCount).toBeGreaterThanOrEqual(1);
    expect(res.html).toContain("<!doctype html>");
    expect(res.html).toContain('<section data-page="1">');
  });

  it("rejects corrupt PDF inputs safely", async () => {
    await expect(renderPdfToHtmlString(new Uint8Array([]))).rejects.toThrow();
  });
});
