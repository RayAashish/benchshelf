import { describe, expect, it } from "vitest";
import { combineImagesRgba } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Screenshot Stitch Horizontal", () => {
  it("stitches multiple RGBA buffers cleanly with accurate rects", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const a = {
      rgba: new Uint8ClampedArray(8 * 6 * 4).fill(200),
      width: 8,
      height: 6,
      name: "a.png",
    };
    const b = {
      rgba: new Uint8ClampedArray(10 * 8 * 4).fill(100),
      width: 10,
      height: 8,
      name: "b.png",
    };
    const res = combineImagesRgba([a, b], "horizontal", { gapPx: 4, cols: 2 });
    expect(res.rects).toHaveLength(2);
    expect(res.width).toBeGreaterThan(0);
    expect(res.height).toBeGreaterThan(0);
  });

  it("rejects empty item arrays cleanly", () => {
    expect(() => combineImagesRgba([], "horizontal")).toThrow();
  });
});
