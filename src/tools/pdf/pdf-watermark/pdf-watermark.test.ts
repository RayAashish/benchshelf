import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Watermark", () => {
  it("stamps diagonal watermark cleanly across sample.pdf", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const out = await stampPdfTextOverlays(new Uint8Array(pdf), {
      kind: "watermark",
      text: "DRAFT",
      opacity: 0.25,
    });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
  });

  it("rejects empty or invalid PDF bytes", async () => {
    await expect(
      stampPdfTextOverlays(new Uint8Array([]), { kind: "watermark", text: "DRAFT" })
    ).rejects.toThrow();
  });
});
