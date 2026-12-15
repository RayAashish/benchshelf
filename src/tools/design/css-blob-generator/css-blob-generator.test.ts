import { describe, expect, it } from "vitest";
import { generateCssBlob } from "../../../core/engines/designEngine";
describe("css-blob-generator", () => {
  it("produces deterministic SVG markup and valid CSS border-radius", () => {
    const a = generateCssBlob({ seed: 12, points: 8, variance: 25, color: "#2F5BEA" });
    const b = generateCssBlob({ seed: 12, points: 8, variance: 25, color: "#2F5BEA" });
    expect(a.svgMarkup).toBe(b.svgMarkup);
    expect(a.svgMarkup).toContain("<svg");
    expect(a.borderRadiusCss).toContain("border-radius:");
  });
  it("clamps extreme point counts safely", () => {
    const large = generateCssBlob({
      seed: 99999,
      points: 50,
      variance: 90,
      color: "#111111",
      size: 1200,
    });
    expect(large.pathData.startsWith("M ")).toBe(true);
  });
});
