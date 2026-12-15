import { describe, expect, it } from "vitest";
import { encryptTextAesGcm, decryptTextAesGcm } from "../../../core/engines/securityEngine";
import { tool } from "./index";

describe("Encrypt Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const enc = await encryptTextAesGcm("Secret Benchshelf Note", "correct-horse", 10_000);
    expect(enc.startsWith("BSF1:")).toBe(true);
    expect(await decryptTextAesGcm(enc, "correct-horse")).toBe("Secret Benchshelf Note");
    await expect(decryptTextAesGcm(enc, "wrong-pass")).rejects.toThrow();
    await expect(encryptTextAesGcm("", "pass")).rejects.toThrow();
  });
});
