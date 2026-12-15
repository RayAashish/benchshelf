import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyPixelFilterToRgba,
  processImageWithFilter,
} from "../../../core/engines/imageEffectsEngine";
import { FILTER_PRESETS, tool } from "./index";

describe("Image Filters", () => {
  it("applies preset tone curves cleanly on RGB fixtures", () => {
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.jpg"));
    expect(sample.byteLength).toBeGreaterThan(100);

    const src = new Uint8ClampedArray([100, 110, 120, 255, 210, 180, 140, 255]);
    const preset = FILTER_PRESETS.warm;
    const out = applyPixelFilterToRgba(src, 2, 1, {
      kind: "multi",
      brightness: preset.brightness,
      contrast: preset.contrast,
      saturation: preset.saturation,
      warmth: preset.warmth,
    });
    expect(out[0]).toBeGreaterThan(src[0]);
    expect(out.length).toBe(src.length);
  });

  it("handles large grids and rejects invalid bytes", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const large = new Uint8ClampedArray(128 * 128 * 4).fill(150);
    const moody = FILTER_PRESETS.moody;
    const out = applyPixelFilterToRgba(large, 128, 128, {
      kind: "multi",
      brightness: moody.brightness,
      contrast: moody.contrast,
      saturation: moody.saturation,
      vignette: moody.vignette,
    });
    expect(out.length).toBe(large.length);
    await expect(
      processImageWithFilter(new Uint8Array([9, 8]), "bad.jpg", { kind: "multi" })
    ).rejects.toThrow();
  });
});
