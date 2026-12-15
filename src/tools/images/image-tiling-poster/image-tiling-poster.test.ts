import { describe, expect, it } from "vitest";
import { computePosterTiles } from "../../../core/engines/extraToolsEngine";
describe("image-tiling-poster", () => {
  it("computes exact grid tile rectangles covering full image bounds", () => {
    const tiles = computePosterTiles(1000, 800, 2, 2);
    expect(tiles.length).toBe(4);
    expect(tiles[0]).toEqual({ row: 1, col: 1, x: 0, y: 0, w: 500, h: 400 });
    expect(tiles[3]).toEqual({ row: 2, col: 2, x: 500, y: 400, w: 500, h: 400 });
  });
});
