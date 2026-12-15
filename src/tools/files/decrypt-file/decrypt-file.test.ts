import { describe, expect, it } from "vitest";
import { decryptBytesAesGcm, encryptBytesAesGcm } from "../../../core/engines/securityEngine";
describe("decrypt-file", () => {
  it("decrypts a valid BSF1 binary envelope and rejects corrupted envelopes", async () => {
    const enc = await encryptBytesAesGcm(new Uint8Array([10, 20, 30, 40]), "open-sesame");
    const dec = await decryptBytesAesGcm(enc, "open-sesame");
    expect(Array.from(dec)).toEqual([10, 20, 30, 40]);
    await expect(decryptBytesAesGcm(new Uint8Array([0, 1, 2]), "open-sesame")).rejects.toThrow();
  });
});
