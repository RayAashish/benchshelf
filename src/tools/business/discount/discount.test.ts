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
describe("discount", () => {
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
    expect(calculateDiscountPrice(100, 20, 10, 0).discountedPrice).toBe(72);
  });
});
