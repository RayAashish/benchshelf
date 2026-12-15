import { describe, expect, it } from "vitest";
import { maskRoundedOrCircleRgba } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Rounded Corners", () => {
  it("clears outer corners to transparent while keeping centre pixels opaque", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const w = 32;
    const h = 32;
    const src = new Uint8ClampedArray(w * h * 4).fill(255);
    const out = maskRoundedOrCircleRgba(src, w, h, "rounded", 10);
    expect(out[3]).toBe(0);
    const mid = (16 * w + 16) * 4 + 3;
    expect(out[mid]).toBe(255);
  });

  it("handles small icons cleanly without negative radii", () => {
    const tiny = new Uint8ClampedArray(4 * 4 * 4).fill(255);
    const out = maskRoundedOrCircleRgba(tiny, 4, 4, "rounded", 20);
    expect(out.length).toBe(tiny.length);
  });
});
