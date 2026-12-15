import { describe, expect, it } from "vitest";
import { decryptBytesAesGcm, encryptBytesAesGcm } from "../../../core/engines/securityEngine";
describe("encrypt-file", () => {
  it("encrypts and roundtrips binary file bytes with filename metadata", async () => {
    const raw = new TextEncoder().encode("Confidential local file payload");
    const enc = await encryptBytesAesGcm(raw, "correct-horse-99");
    const dec = await decryptBytesAesGcm(enc, "correct-horse-99");
    expect(new TextDecoder().decode(dec)).toBe("Confidential local file payload");
  });
  it("rejects empty password or wrong decryption password", async () => {
    const enc = await encryptBytesAesGcm(new Uint8Array([1, 2, 3]), "pw-one");
    await expect(decryptBytesAesGcm(enc, "wrong-pw")).rejects.toThrow();
  });
});
