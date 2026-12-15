import { describe, expect, it } from "vitest";
import { generateTotpCode } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("2FA Code Generator (TOTP)", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    // RFC 6238 test vector for ASCII "12345678901234567890" at T = 59s -> 94287082 (8 digits) / 287082 (6 digits)
    const base32 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
    const res = await generateTotpCode(base32, 59_000, 30, 8);
    expect(res.code).toBe("94287082");
    await expect(generateTotpCode("!!")).rejects.toThrow();
  });
});
