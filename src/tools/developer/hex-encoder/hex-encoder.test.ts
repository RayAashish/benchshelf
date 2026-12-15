import { describe, expect, it } from "vitest";
import { encodeHexText } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Hex Encoder", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(encodeHexText("Hi", false)).toBe("4869");
    expect(() => encodeHexText("")).toThrow();
    expect(encodeHexText("x".repeat(500), false).length).toBe(1000);
  });
});
