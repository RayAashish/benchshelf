import { describe, expect, it } from "vitest";
import { calculateEmi } from "../../../core/engines/calculatorEngine";
import { tool } from "./index";

describe("utilities/emi-calculator", () => {
  it("computes standard reducing-balance EMI and zero-interest EMI accurately", () => {
    expect(tool.id).toBe("emi-calculator");
    const std = calculateEmi(100000, 12, 12);
    expect(std.monthlyEmi).toBeCloseTo(8884.88, 2);
    expect(std.totalInterest).toBeCloseTo(6618.55, 1);

    const zero = calculateEmi(12000, 0, 12);
    expect(zero.monthlyEmi).toBe(1000);
    expect(zero.totalInterest).toBe(0);
  });

  it("rejects non-positive principal, negative rates, and invalid tenures", () => {
    expect(() => calculateEmi(0, 5, 12)).toThrow();
    expect(() => calculateEmi(1000, -1, 12)).toThrow();
    expect(() => calculateEmi(1000, 5, 0)).toThrow();
  });
});
