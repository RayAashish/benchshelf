import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { stampPdfTextOverlays } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Add Date", () => {
  it("stamps date label cleanly onto fixture PDF", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const pdf = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.pdf"));
    const out = await stampPdfTextOverlays(new Uint8Array(pdf), {
      kind: "date",
      dateText: "2026-12-15",
    });
    expect(out.pageCount).toBeGreaterThanOrEqual(1);
  });

  it("rejects empty files cleanly", async () => {
    await expect(
      stampPdfTextOverlays(new Uint8Array([]), { kind: "date", dateText: "2026-12-15" })
    ).rejects.toThrow();
  });
});
