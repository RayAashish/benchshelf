import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyPixelFilterToRgba,
  processImageWithFilter,
} from "../../../core/engines/imageEffectsEngine";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { tool } from "./index";

describe("Image Effects", () => {
  it("registers as ready with valid metadata and guide", () => {
    expect(tool.id).toBe("image-effects");
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });

  it("transforms pixel buffers cleanly including large-grid sanity inputs", () => {
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(sample, "sample.png")).toBe("png");

    const small = new Uint8ClampedArray([
      245, 250, 245, 255, 20, 220, 40, 255, 190, 60, 40, 255, 255, 255, 255, 255,
    ]);
    const out = applyPixelFilterToRgba(small, 2, 2, {
      kind: "multi",
      contrast: 1.2,
      saturation: 1.1,
      vignette: 0.3,
      blur: 0,
    });
    expect(out.length).toBe(small.length);

    // Large buffer sanity (128x128 RGBA)
    const large = new Uint8ClampedArray(128 * 128 * 4);
    for (let i = 0; i < large.length; i += 4) {
      large[i] = (i * 3) % 256;
      large[i + 1] = (i * 5) % 256;
      large[i + 2] = 140;
      large[i + 3] = 255;
    }
    const largeOut = applyPixelFilterToRgba(large, 128, 128, {
      kind: "multi",
      contrast: 1.2,
      saturation: 1.1,
      vignette: 0.3,
      blur: 0,
    });
    expect(largeOut.length).toBe(large.length);
  });

  it("rejects empty or invalid bytes cleanly", async () => {
    await expect(
      processImageWithFilter(new Uint8Array([]), "empty.png", {
        kind: "multi",
        contrast: 1.2,
        saturation: 1.1,
        vignette: 0.3,
        blur: 0,
      })
    ).rejects.toThrow();
    await expect(
      processImageWithFilter(new Uint8Array([1, 2, 3, 4]), "broken.bin", {
        kind: "multi",
        contrast: 1.2,
        saturation: 1.1,
        vignette: 0.3,
        blur: 0,
      })
    ).rejects.toThrow();
  });
});
