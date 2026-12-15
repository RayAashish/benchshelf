import { describe, expect, it } from "vitest";
import {
  calculateBreakEven,
  calculateCommission,
  calculateConversionRate,
  calculateCpc,
  calculateCpm,
  calculateCtr,
  calculateDiscountPrice,
  calculateMarginFromCostAndPrice,
  calculateNetProfitMargin,
  calculatePriceFromMarkup,
  calculateRevenueProjection,
  calculateRoas,
} from "../../../core/engines/businessEngine";
describe("break-even-calculator", () => {
  it("computes accurate results and validates bad inputs", () => {
    void calculateBreakEven;
    void calculateCommission;
    void calculateConversionRate;
    void calculateCpc;
    void calculateCpm;
    void calculateCtr;
    void calculateDiscountPrice;
    void calculateMarginFromCostAndPrice;
    void calculateNetProfitMargin;
    void calculatePriceFromMarkup;
    void calculateRevenueProjection;
    void calculateRoas;
    expect(calculateBreakEven(2400, 45, 15).breakEvenUnits).toBe(80);
    expect(() => calculateBreakEven(100, 10, 15)).toThrow();
  });
});
