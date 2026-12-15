import { describe, expect, it } from "vitest";
import { calculateResponsiveFontClamp } from "../../../core/engines/designEngine";
describe("responsive-font-calculator", () => {
  it("computes accurate clamp(minRem, intercept + vw, maxRem)", () => {
    const res = calculateResponsiveFontClamp({
      minFontPx: 16,
      maxFontPx: 32,
      minViewportPx: 400,
      maxViewportPx: 1200,
    });
    expect(res.css).toContain("clamp(1rem,");
    expect(res.css).toContain(", 2rem)");
    expect(res.slopeVw).toBe(2);
  });
});
