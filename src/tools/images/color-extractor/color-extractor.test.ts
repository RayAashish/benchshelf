import { describe, expect, it } from "vitest";
import { extractDominantPaletteFromRgba } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Color Extractor", () => {
  it("extracts dominant palette swatches sorted by frequency", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const buf = new Uint8ClampedArray([
      47, 91, 234, 255, 47, 91, 234, 255, 47, 91, 234, 255, 240, 180, 40, 255,
    ]);
    const swatches = extractDominantPaletteFromRgba(buf, 4);
    expect(swatches[0].hex).toBe("#2F5BEA");
    expect(swatches[0].percent).toBe(75);
  });

  it("rejects empty buffers safely", () => {
    expect(() => extractDominantPaletteFromRgba(new Uint8ClampedArray([]), 5)).toThrow();
  });
});
