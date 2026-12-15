import { describe, expect, it } from "vitest";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Restrict", () => {
  it("validates metadata and requires PDF bytes cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([1, 2, 3]), {
        action: "restrict",
        ownerPassword: "owner",
        allowPrint: false,
        allowModify: false,
        allowExtract: false,
      })
    ).rejects.toThrow();
  });

  it("rejects empty files cleanly", async () => {
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([]), {
        action: "restrict",
        ownerPassword: "owner",
        allowPrint: true,
        allowModify: false,
        allowExtract: false,
      })
    ).rejects.toThrow();
  });
});
