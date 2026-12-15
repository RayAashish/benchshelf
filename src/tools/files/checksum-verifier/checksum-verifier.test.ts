import { describe, expect, it } from "vitest";
import { verifyFileChecksum } from "../../../core/engines/extraToolsEngine";
describe("checksum-verifier", () => {
  it("verifies exact SHA-256 digest and detects mismatches cleanly", async () => {
    const data = new TextEncoder().encode("hello");
    const expected = "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824";
    const ok = await verifyFileChecksum(data, expected);
    expect(ok.matches).toBe(true);
    const bad = await verifyFileChecksum(data, expected.replace("2cf2", "0000"));
    expect(bad.matches).toBe(false);
  });
  it("rejects non-hex checksum strings", async () => {
    await expect(verifyFileChecksum(new Uint8Array([1]), "not-hex!")).rejects.toThrow();
  });
});
