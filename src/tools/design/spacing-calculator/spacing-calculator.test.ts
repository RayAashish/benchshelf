import { describe, expect, it } from "vitest";
import { calculateSpacingScale } from "../../../core/engines/designEngine";
describe("spacing-calculator", () => {
  it("builds modular spacing tokens with px and rem values", () => {
    const scale = calculateSpacingScale(8);
    expect(scale[0].px).toBe(4);
    expect(scale[1].px).toBe(8);
    expect(scale[1].rem).toBe(0.5);
  });
});
