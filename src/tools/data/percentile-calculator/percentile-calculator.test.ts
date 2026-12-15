import { describe, expect, it } from "vitest";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Percentile Calculator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = computeStatistics("10, 20, 30, 40, 50", 50);
    expect(s.percentileValue).toBe(30);
    expect(() => computeStatistics("abc")).toThrow();
    const big = Array.from({ length: 1000 }, (_, i) => String(i + 1)).join(",");
    expect(computeStatistics(big, 90).count).toBe(1000);
  });
});
