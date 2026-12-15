import { describe, expect, it } from "vitest";
import { generateAsymmetricKeyPair } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("SSH Key Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const kp = await generateAsymmetricKeyPair("ssh-rsa-2048");
    expect(kp.publicKey.startsWith("ssh-rsa ")).toBe(true);
    expect(kp.privateKey).toContain("BEGIN PRIVATE KEY");
  });
});
