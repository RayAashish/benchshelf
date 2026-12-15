import { describe, expect, it } from "vitest";
import {
  applyMatteToRgba,
  buildU2NetInputTensor,
  removeBackgroundRgbaOffline,
} from "../../../core/engines/bgRemoveEngine";
import { tool } from "./index";

describe("Remove Background", () => {
  it("runs local ONNX segmentation model cleanly and builds valid matte cutouts", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const w = 16;
    const h = 16;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const center = x >= 4 && x < 12 && y >= 4 && y < 12;
        rgba[i] = center ? 220 : 20;
        rgba[i + 1] = center ? 180 : 120;
        rgba[i + 2] = center ? 160 : 20;
        rgba[i + 3] = 255;
      }
    }
    const tensor = buildU2NetInputTensor(rgba, w, h);
    expect(tensor.length).toBe(3 * 320 * 320);

    const out = await removeBackgroundRgbaOffline(rgba, w, h);
    expect(out.length).toBe(rgba.length);
  }, 25000);

  it("composites solid matte backgrounds and rejects invalid pixel dimensions", async () => {
    const px = new Uint8ClampedArray(4 * 4 * 4).fill(200);
    const matte = new Float32Array(4 * 4).fill(0);
    matte[5] = 1;
    const comp = applyMatteToRgba(px, 4, 4, matte, 4, 4, "#FFFFFF");
    expect(comp[0]).toBe(255);
    await expect(removeBackgroundRgbaOffline(new Uint8ClampedArray(0), 0, 0)).rejects.toThrow();
  });
});
