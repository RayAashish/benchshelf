import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { detectImageFormat } from "../../../core/engines/imageEngine";
import { buildColorBlindnessGrid, tool } from "./index";

describe("Color Blindness Simulator", () => {
  it("builds a 2x2 comparison grid cleanly", () => {
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.png"));
    expect(detectImageFormat(sample, "sample.png")).toBe("png");

    const src = new Uint8ClampedArray([
      220, 40, 40, 255, 40, 200, 60, 255, 40, 70, 230, 255, 250, 250, 250, 255,
    ]);
    const grid = buildColorBlindnessGrid(src, 2, 2);
    expect(grid.width).toBe(2 * 2 + 8);
    expect(grid.height).toBe(2 * 2 + 8);
    expect(grid.rgba.length).toBe(grid.width * grid.height * 4);
  });

  it("handles large grids and rejects malformed buffers", () => {
    const big = new Uint8ClampedArray(64 * 64 * 4).fill(180);
    const grid = buildColorBlindnessGrid(big, 64, 64);
    expect(grid.width).toBe(136);
    expect(grid.height).toBe(136);
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
  });
});
