import { describe, expect, it } from "vitest";
import { generateRandomBase64Tokens } from "../../../core/engines/securityToolsEngine";
describe("random-base64", () => {
  it("creates distinct standard and URL-safe Base64 keys", () => {
    const keys = generateRandomBase64Tokens({ byteLength: 32, count: 4, urlSafe: true });
    expect(keys.length).toBe(4);
    expect(new Set(keys).size).toBe(4);
    expect(keys[0]).not.toMatch(/[+/=]/);
  });
});
