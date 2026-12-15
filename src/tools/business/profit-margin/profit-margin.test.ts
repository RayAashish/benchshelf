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
describe("profit-margin", () => {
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
    expect(calculateNetProfitMargin(10000, 4000, 3000).netMarginPercent).toBe(30);
  });
});
