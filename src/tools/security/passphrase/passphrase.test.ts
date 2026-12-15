import { describe, expect, it } from "vitest";
import { generatePassphrase } from "../../../core/engines/securityToolsEngine";
describe("passphrase", () => {
  it("creates requested number of random words and entropy calculation", () => {
    const res = generatePassphrase({
      words: 6,
      separator: "-",
      capitalize: true,
      includeNumber: false,
    });
    expect(res.passphrase.split("-").length).toBe(6);
    expect(res.entropyBits).toBeGreaterThan(45);
  });
});
