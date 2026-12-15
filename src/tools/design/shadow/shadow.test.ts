import { describe, expect, it } from "vitest";
import { buildBoxShadowCss } from "../../../core/engines/designEngine";
describe("shadow", () => {
  it("builds multi-layer shadow rules", () => {
    const out = buildBoxShadowCss([
      { offsetX: 0, offsetY: 4, blur: 10, spread: 0, color: "#000000", opacity: 0.1 },
      { offsetX: 0, offsetY: 16, blur: 32, spread: -6, color: "#000000", opacity: 0.14 },
    ]);
    expect(out.value.split("rgba(").length - 1).toBe(2);
  });
});
