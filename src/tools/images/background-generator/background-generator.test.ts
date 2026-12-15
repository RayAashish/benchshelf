import { describe, expect, it } from "vitest";
import { generateProceduralRgba } from "../../../core/engines/imageEffectsEngine";
import { buildCssPatternCode, tool } from "./index";

describe("Background Generator", () => {
  it("synthesizes clean procedural RGBA pixels and CSS helpers", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const px = generateProceduralRgba("gradient", 32, 32, {
      colorA: "#2F5BEA",
      colorB: "#8B5CF6",
      colorC: "#10B981",
      patternType: "grid",
      scale: 16,
      noiseAmount: 30,
    });
    expect(px.length).toBe(32 * 32 * 4);
    expect(px[3]).toBe(255);
    expect(buildCssPatternCode("grid", 24, "#FFFFFF", "#E4E2DC")).toContain("background-image:");
  });

  it("clamps oversized requests cleanly", () => {
    const px = generateProceduralRgba("gradient", 2, 2);
    expect(px.length).toBe(16 * 16 * 4);
  });
});
