import { describe, expect, it } from "vitest";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("Statistics Calculator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = computeStatistics("10, 20, 30");
    expect(s.mean).toBe(20);
    expect(s.sum).toBe(60);
    expect(() => computeStatistics("x, y")).toThrow();
    expect(computeStatistics(Array.from({ length: 1000 }, (_, i) => i).join(",")).count).toBe(1000);
  });
});
