import { describe, expect, it } from "vitest";
import { buildCssVariablesSnippet, buildPaletteStripSvg, tool } from "./index";

describe("Image Palette", () => {
  it("renders labelled SVG swatch strip and CSS variables", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const swatches = [
      { hex: "#2F5BEA", percent: 50, r: 47, g: 91, b: 234 },
      { hex: "#F7F6F3", percent: 50, r: 247, g: 246, b: 243 },
    ];
    const svg = buildPaletteStripSvg(swatches);
    expect(svg).toContain("#2F5BEA");
    expect(svg).toContain('width="320"');
    const css = buildCssVariablesSnippet(swatches);
    expect(css).toContain("--palette-1: #2F5BEA;");
  });

  it("handles single swatch cleanly", () => {
    const svg = buildPaletteStripSvg([{ hex: "#1B1B1A", percent: 100, r: 27, g: 27, b: 26 }]);
    expect(svg).toContain('width="160"');
  });
});
