import { describe, expect, it } from "vitest";
import { convertTextToPdf } from "../../../core/engines/documentToPdfEngine";
import { tool } from "./index";

describe("Text To PDF", () => {
  it("builds valid multi-page PDF documents cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const input =
      "Benchshelf Meeting Notes\n\nAll files remain on your computer.\n\n1. Review project deliverables.\n2. Confirm Friday release checklist.\n3. Share signed PDF report offline.";
    const out = await convertTextToPdf(input, { pageSize: "a4" });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    expect(new TextDecoder().decode(out.bytes.subarray(0, 5))).toBe("%PDF-");

    // Large input sanity test
    const big = new Array(80).fill(input).join("\n");
    const bigPdf = await convertTextToPdf(big, { pageSize: "letter" });
    expect(bigPdf.pageCount).toBeGreaterThan(1);
  });

  it("rejects empty inputs cleanly", async () => {
    await expect(convertTextToPdf("   ")).rejects.toThrow();
  });
});
