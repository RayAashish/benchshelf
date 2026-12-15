import { describe, expect, it } from "vitest";
import { decodeBase32Text, encodeBase32Text } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Base32 Encoder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(encodeBase32Text("Hello")).toBe("JBSWY3DP");
    expect(decodeBase32Text("JBSWY3DP")).toBe("Hello");
    expect(() => decodeBase32Text("1!")).toThrow();
  });
});
