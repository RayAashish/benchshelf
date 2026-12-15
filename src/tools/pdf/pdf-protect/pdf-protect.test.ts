import { describe, expect, it } from "vitest";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Protect", () => {
  it("registers ready with complete guide and validates password requirement", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), {
        action: "protect",
        userPassword: "",
        ownerPassword: "",
      })
    ).rejects.toThrow(/password/i);
  });

  it("rejects non-PDF bytes cleanly", async () => {
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([1, 2, 3]), {
        action: "protect",
        userPassword: "secret",
        ownerPassword: "secret",
      })
    ).rejects.toThrow();
  });
});
