import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertHtmlToPdf } from "../../../core/engines/documentToPdfEngine";
import { tool } from "./index";

describe("HTML To PDF", () => {
  it("builds valid multi-page PDF documents cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const input = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.html"), "utf8");
    const out = await convertHtmlToPdf(input, { pageSize: "a4" });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    expect(new TextDecoder().decode(out.bytes.subarray(0, 5))).toBe("%PDF-");

    // Large input sanity test
    const big = new Array(80).fill(input).join("\n");
    const bigPdf = await convertHtmlToPdf(big, { pageSize: "letter" });
    expect(bigPdf.pageCount).toBeGreaterThan(1);
  });

  it("rejects empty inputs cleanly", async () => {
    await expect(convertHtmlToPdf("   ")).rejects.toThrow();
  });
});
