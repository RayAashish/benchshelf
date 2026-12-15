import { describe, expect, it } from "vitest";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("PDF Change Password", () => {
  it("validates PDF structure and guide completeness", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([1, 2, 3]), {
        action: "change-password",
        currentPassword: "old",
        newUserPassword: "new",
        newOwnerPassword: "new",
      })
    ).rejects.toThrow();
  });

  it("requires valid PDF input", async () => {
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([]), {
        action: "change-password",
        currentPassword: "",
        newUserPassword: "abc",
        newOwnerPassword: "abc",
      })
    ).rejects.toThrow();
  });
});
