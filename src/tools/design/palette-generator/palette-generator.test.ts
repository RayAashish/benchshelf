import { describe, expect, it } from "vitest";
import { generateColorPalette } from "../../../core/engines/designEngine";
describe("palette-generator", () => {
  it("creates 10-step Tailwind scale and CSS variables", () => {
    const res = generateColorPalette("#2F5BEA", "tailwind-scale");
    expect(res.swatches.length).toBe(10);
    expect(res.cssVariables).toContain("--color-500:");
  });
  it("supports analogous, complementary, split, triadic, and monochromatic harmonies", () => {
    for (const h of ["analogous", "complementary", "split", "triadic", "monochromatic"] as const) {
      expect(generateColorPalette("#2F5BEA", h).swatches.length).toBe(5);
    }
  });
});
