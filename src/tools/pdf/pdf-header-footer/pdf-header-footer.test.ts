import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Header Footer", () => {
  it("stamps header and footer lines onto sample.pdf", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const out = await stampPdfTextOverlays(new Uint8Array(pdf), {
      kind: "header-footer",
      headerText: "Header",
      footerText: "Footer",
    });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
    expect(out.bytes.byteLength).toBeGreaterThan(pdf.byteLength - 500);
  });

  it("rejects corrupt inputs cleanly", async () => {
    await expect(
      stampPdfTextOverlays(new Uint8Array([]), { kind: "header-footer", headerText: "A" })
    ).rejects.toThrow();
  });
});
