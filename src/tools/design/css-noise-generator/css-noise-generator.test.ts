import { describe, expect, it } from "vitest";
import { generateCssNoise } from "../../../core/engines/designEngine";
describe("css-noise-generator", () => {
  it("creates an offline data-URI SVG noise CSS block", () => {
    const res = generateCssNoise({ baseFrequency: 0.8, octaves: 3, opacity: 0.2 });
    expect(res.svgMarkup).toContain("feTurbulence");
    expect(res.css).toContain("data:image/svg+xml");
  });
  it("clamps out-of-range frequency, octaves, and opacity", () => {
    const res = generateCssNoise({ baseFrequency: 100, octaves: 99, opacity: 5 });
    expect(res.svgMarkup).toContain('numOctaves="6"');
  });
});
