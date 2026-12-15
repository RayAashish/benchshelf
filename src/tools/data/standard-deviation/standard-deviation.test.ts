import { describe, expect, it } from "vitest";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Standard Deviation Calculator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = computeStatistics("2 4 4 4 5 5 7 9");
    expect(s.popStdDev).toBeCloseTo(2, 4);
    expect(() => computeStatistics("")).toThrow();
    expect(computeStatistics(Array(500).fill("5").join(" ")).popStdDev).toBe(0);
  });
});
