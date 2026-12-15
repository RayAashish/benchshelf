import { describe, expect, it } from "vitest";
import { buildBoxShadowCss } from "../../../core/engines/designEngine";
describe("css-shadow", () => {
  it("formats standard and inset CSS box-shadows", () => {
    const res = buildBoxShadowCss([
      { offsetX: 0, offsetY: 12, blur: 24, spread: -4, color: "#1B1B1A", opacity: 0.2 },
    ]);
    expect(res.css).toBe("box-shadow: 0px 12px 24px -4px rgba(27, 27, 26, 0.2);");
    expect(
      buildBoxShadowCss([
        { offsetX: 2, offsetY: 2, blur: 6, spread: 0, color: "#000000", opacity: 0.3, inset: true },
      ]).value
    ).toContain("inset ");
  });
  it("falls back cleanly when layers array is empty", () => {
    expect(buildBoxShadowCss([]).css).toContain("box-shadow:");
  });
});
