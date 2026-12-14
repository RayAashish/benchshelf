import { describe, expect, it } from "vitest";
import { calculatePercentage } from "../../../core/engines/calculatorEngine";
import { tool } from "./index";

describe("utilities/percentage-calculator", () => {
  it("computes percent-of, share, and percent-change accurately", () => {
    expect(tool.id).toBe("percentage-calculator");
    expect(calculatePercentage("percent-of", 20, 150).result).toBe(30);
    expect(calculatePercentage("what-percent", 25, 200).result).toBe(12.5);
    expect(calculatePercentage("percent-change", 100, 125).result).toBe(25);
    expect(calculatePercentage("percent-change", 100, 80).summary).toContain("decrease");
  });

  it("rejects division by zero", () => {
    expect(() => calculatePercentage("what-percent", 10, 0)).toThrow();
    expect(() => calculatePercentage("percent-change", 0, 10)).toThrow();
  });
});
