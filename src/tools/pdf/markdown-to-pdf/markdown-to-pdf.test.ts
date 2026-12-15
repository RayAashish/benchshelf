import { describe, expect, it } from "vitest";
import { convertMarkdownToPdf } from "../../../core/engines/documentToPdfEngine";
import { tool } from "./index";

describe("Markdown To PDF", () => {
  it("builds valid multi-page PDF documents cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const input =
      "# Benchshelf Offline Summary\n\nEverything converts locally on your machine.\n\n## Key Highlights\n\n- Zero uploads\n- Clean typography for headings and code blocks\n- Fast multi-page wrapping\n\n```\npnpm test:privacy\n```";
    const out = await convertMarkdownToPdf(input, { pageSize: "a4" });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    expect(new TextDecoder().decode(out.bytes.subarray(0, 5))).toBe("%PDF-");

    // Large input sanity test
    const big = new Array(80).fill(input).join("\n");
    const bigPdf = await convertMarkdownToPdf(big, { pageSize: "letter" });
    expect(bigPdf.pageCount).toBeGreaterThan(1);
  });

  it("rejects empty inputs cleanly", async () => {
    await expect(convertMarkdownToPdf("   ")).rejects.toThrow();
  });
});
