import { describe, expect, it } from "vitest";
import { buildGlassmorphismCss } from "../../../core/engines/designEngine";
describe("glassmorphism-generator", () => {
  it("builds backdrop-filter and RGBA tint CSS", () => {
    const out = buildGlassmorphismCss({
      blur: 16,
      opacity: 0.25,
      borderOpacity: 0.5,
      tintColor: "#FFFFFF",
    });
    expect(out.css).toContain("backdrop-filter: blur(16px);");
    expect(out.css).toContain("rgba(255, 255, 255, 0.25)");
  });
  it("clamps out-of-range blur values", () => {
    expect(
      buildGlassmorphismCss({ blur: 999, opacity: 2, borderOpacity: -1, tintColor: "#FFFFFF" })
        .backdropFilter
    ).toBe("blur(48px)");
  });
});
