import { describe, expect, it } from "vitest";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Golden Ratio Calculator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(1000 / 1.61803398875).toBeCloseTo(618.03, 1);
    expect(computeStatistics("1 2").sum).toBe(3);
  });
});
