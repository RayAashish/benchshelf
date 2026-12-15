import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertDocxToPdf } from "../../../core/engines/documentToPdfEngine";
import { tool } from "./index";

describe("Word to PDF", () => {
  it("converts tests/fixtures/sample.docx into valid multi-line PDF", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const docx = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.docx"));
    const out = await convertDocxToPdf(new Uint8Array(docx), { pageSize: "a4" });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    expect(new TextDecoder().decode(out.bytes.subarray(0, 5))).toBe("%PDF-");
  });

  it("rejects empty or non-DOCX files cleanly", async () => {
    await expect(convertDocxToPdf(new Uint8Array([]))).rejects.toThrow();
    await expect(convertDocxToPdf(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });
});
