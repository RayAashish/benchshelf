import { describe, expect, it } from "vitest";
import { generateRandomHexTokens } from "../../../core/engines/securityToolsEngine";
describe("random-hex", () => {
  it("generates exact byte-length hex tokens", () => {
    const tokens = generateRandomHexTokens({ byteLength: 32, count: 2, uppercase: true });
    expect(tokens.length).toBe(2);
    expect(tokens[0]).toMatch(/^[0-9A-F]{64}$/);
  });
});
