import { describe, expect, it } from "vitest";
import { runPdfSecurityWithQpdf } from "../../../core/engines/pdfAdvancedEngine";
import { tool } from "./index";

describe("Unlock PDF", () => {
  it("requires known password explicitly and exposes complete guide", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), {
        action: "unlock",
        password: "",
      })
    ).rejects.toThrow(/password/i);
  });

  it("rejects empty files cleanly", async () => {
    await expect(
      runPdfSecurityWithQpdf(new Uint8Array([]), { action: "unlock", password: "abc" })
    ).rejects.toThrow();
  });
});
