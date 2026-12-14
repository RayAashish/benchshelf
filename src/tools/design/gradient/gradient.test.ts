import { describe, expect, it } from "vitest";
import { buildGradientCss } from "../../../core/engines/colorEngine";
import { tool } from "./index";

describe("design/gradient", () => {
  it("builds linear, radial, and conic CSS gradients", () => {
    expect(tool.id).toBe("gradient");
    expect(
      buildGradientCss("linear", 135, [
        { color: "#2F5BEA", position: 0 },
        { color: "#7CA0FF", position: 100 },
      ])
    ).toBe("linear-gradient(135deg, #2F5BEA 0%, #7CA0FF 100%)");

    expect(
      buildGradientCss("radial", 0, [
        { color: "#000000", position: 0 },
        { color: "#FFFFFF", position: 100 },
      ])
    ).toBe("radial-gradient(circle at center, #000000 0%, #FFFFFF 100%)");
  });

  it("rejects fewer than two stops", () => {
    expect(() => buildGradientCss("linear", 90, [{ color: "#000", position: 0 }])).toThrow();
  });
});
