import { describe, expect, it } from "vitest";
import { computeCenterCropRect, cropOneForBatch, tool } from "./index";

describe("Batch Crop", () => {
  it("computes centred aspect crop coordinates accurately", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const sq = computeCenterCropRect(1600, 900, "1:1");
    expect(sq).toEqual({ x: 350, y: 0, width: 900, height: 900 });
    const wide = computeCenterCropRect(1000, 1000, "16:9");
    expect(wide.width).toBe(1000);
    expect(wide.height).toBe(563);
  });

  it("rejects empty or invalid files cleanly", async () => {
    await expect(cropOneForBatch(new Uint8Array([]), "empty.jpg", "1:1")).rejects.toThrow();
  });
});
