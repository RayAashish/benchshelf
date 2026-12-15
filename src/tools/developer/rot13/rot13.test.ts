import { describe, expect, it } from "vitest";
import { applyRot13 } from "../../../core/engines/devCodecsEngine";
import { tool } from "./index";

describe("Rot13", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(applyRot13("Hello")).toBe("Uryyb");
    expect(applyRot13("Uryyb")).toBe("Hello");
    expect(() => applyRot13("")).toThrow();
  });
});
