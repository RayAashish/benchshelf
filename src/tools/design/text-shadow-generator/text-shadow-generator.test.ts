import { describe, expect, it } from "vitest";
import { buildTextShadowCss } from "../../../core/engines/designEngine";
describe("text-shadow-generator", () => {
  it("formats crisp CSS text-shadow values", () => {
    const res = buildTextShadowCss({
      offsetX: 0,
      offsetY: 2,
      blur: 8,
      color: "#2F5BEA",
      opacity: 0.35,
    });
    expect(res.css).toBe("text-shadow: 0px 2px 8px rgba(47, 91, 234, 0.35);");
  });
});
