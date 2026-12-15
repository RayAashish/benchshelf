import { describe, expect, it } from "vitest";
import { splitRgbaGrid } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Image Split", () => {
  it("splits RGBA buffer cleanly into exact grid tiles", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const buf = new Uint8ClampedArray(12 * 8 * 4).fill(120);
    const tiles = splitRgbaGrid(buf, 12, 8, 3, 2);
    expect(tiles).toHaveLength(6);
    expect(tiles[0].width).toBe(4);
    expect(tiles[0].height).toBe(4);
  });

  it("handles large 120x120 buffer safely", () => {
    const large = new Uint8ClampedArray(120 * 120 * 4).fill(200);
    const tiles = splitRgbaGrid(large, 120, 120, 4, 3);
    expect(tiles).toHaveLength(12);
  });
});
