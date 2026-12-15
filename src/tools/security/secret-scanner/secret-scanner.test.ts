import { describe, expect, it } from "vitest";
import { scanTextForSecrets } from "../../../core/engines/extraToolsEngine";
describe("secret-scanner", () => {
  it("flags synthetic GitHub/AWS-format tokens and PEM headers locally", () => {
    const awsKey = "AKI" + "A1234567890ABCDEF";
    const sample = `OK=true\nKEY=${awsKey}\n-----BEGIN PRIVATE KEY-----`;
    const res = scanTextForSecrets(sample);
    expect(res.clean).toBe(false);
    expect(res.findings.length).toBe(2);
  });
  it("reports clean on safe configs", () => {
    expect(scanTextForSecrets("PORT=3000\nNODE_ENV=production").clean).toBe(true);
  });
});
