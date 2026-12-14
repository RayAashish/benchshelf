import { describe, expect, it } from "vitest";
import {
  estimatePasswordStrength,
  generateSecurePassword,
} from "../../../core/engines/securityEngine";
import { tool } from "./index";

describe("security/password", () => {
  it("generates CSPRNG passwords respecting length and character classes", () => {
    expect(tool.id).toBe("password");
    const pw = generateSecurePassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    });
    expect(pw).toHaveLength(24);
    expect(pw).toMatch(/[A-Z]/);
    expect(pw).toMatch(/[a-z]/);
    expect(pw).toMatch(/[0-9]/);
    expect(pw).toMatch(/[^A-Za-z0-9]/);
    expect(estimatePasswordStrength(pw).label).toBe("Very strong");
  });

  it("rejects empty character sets and clamps extreme lengths", () => {
    expect(() =>
      generateSecurePassword({
        length: 12,
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
      })
    ).toThrow();
    expect(
      generateSecurePassword({
        length: 999,
        uppercase: true,
        lowercase: true,
        numbers: false,
        symbols: false,
      })
    ).toHaveLength(128);
  });
});
