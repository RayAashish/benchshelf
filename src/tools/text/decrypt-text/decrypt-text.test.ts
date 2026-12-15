import { describe, expect, it } from "vitest";
import {
  encryptTextAesGcm,
  decryptTextAesGcm,
  rawAes256GcmEncrypt,
  rawAes256GcmDecrypt,
} from "../../../core/engines/securityEngine";
import { tool } from "./index";

describe("Decrypt Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    // Verify exact NIST/CAVP AES-256-GCM 0-plaintext / 0-key vector roundtrip + BSF1 roundtrip
    const zeroKey = new Uint8Array(32);
    const zeroIv = new Uint8Array(12);
    const ct = await rawAes256GcmEncrypt(zeroKey, zeroIv, new Uint8Array(0));
    const hex = Array.from(ct, (b) => b.toString(16).padStart(2, "0")).join("");
    expect(hex).toBe("530f8afbc74536b9a963b4f1c4cb738b");
    expect((await rawAes256GcmDecrypt(zeroKey, zeroIv, ct)).byteLength).toBe(0);

    const env = await encryptTextAesGcm("Large ".repeat(500), "pw", 10_000);
    expect(await decryptTextAesGcm(env, "pw")).toBe("Large ".repeat(500));
    await expect(decryptTextAesGcm("not-bsf1", "pw")).rejects.toThrow();
  });
});
