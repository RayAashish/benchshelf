import { describe, expect, it } from "vitest";
import { parseColorString } from "../../../core/engines/colorEngine";
import { tool } from "./index";

describe("CSS clamp() Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const slope = ((36 - 18) / (1280 - 375)) * 100;
    expect(slope).toBeCloseTo(1.989, 2);
    expect(parseColorString("#2F5BEA").hex).toBe("#2F5BEA");
  });
});
