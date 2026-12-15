import { describe, expect, it } from "vitest";
import { rgbaToAsciiArt } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Image To ASCII", () => {
  it("converts luminance pixels into scaled ASCII rows", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const w = 32;
    const h = 32;
    const buf = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const dark = x < w / 2 ? 0 : 255;
        buf[i] = dark;
        buf[i + 1] = dark;
        buf[i + 2] = dark;
        buf[i + 3] = 255;
      }
    }
    const art = rgbaToAsciiArt(buf, w, h, 24, false);
    const lines = art.split("\n");
    expect(lines[0].length).toBe(24);
    expect(lines[0][0]).toBe("@");
    expect(lines[0][lines[0].length - 1]).toBe(" ");
  });

  it("rejects empty or invalid sizes", () => {
    expect(() => rgbaToAsciiArt(new Uint8ClampedArray(0), 0, 0, 32)).toThrow();
  });
});
