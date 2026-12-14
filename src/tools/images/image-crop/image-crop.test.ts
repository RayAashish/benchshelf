import { describe, expect, it } from "vitest";
import { computeCenteredCropRect, tool } from "./index";

describe("images/image-crop", () => {
  it("computes centered crop rectangles for standard aspect ratios", () => {
    expect(tool.id).toBe("image-crop");
    expect(tool.status).toBe("ready");

    expect(computeCenteredCropRect(1600, 900, 1)).toEqual({
      x: 350,
      y: 0,
      width: 900,
      height: 900,
    });
    expect(computeCenteredCropRect(1000, 1000, 16 / 9)).toEqual({
      x: 0,
      y: 218,
      width: 1000,
      height: 563,
    });
  });

  it("rejects zero or negative dimensions", () => {
    expect(() => computeCenteredCropRect(0, 100, 1)).toThrow();
    expect(() => computeCenteredCropRect(100, 100, 0)).toThrow();
  });

  it("handles large 8K dimensions without overflow", () => {
    const rect = computeCenteredCropRect(7680, 4320, 4 / 3);
    expect(rect.height).toBe(4320);
    expect(rect.width).toBe(5760);
  });
});
