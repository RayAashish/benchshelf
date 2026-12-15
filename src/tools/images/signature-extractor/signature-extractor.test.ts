import { describe, expect, it } from "vitest";
import { extractSignatureInkRgba } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Signature Extractor", () => {
  it("extracts tightly cropped dark signature ink over transparent pixels", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const w = 32;
    const h = 24;
    const buf = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < buf.length; i += 4) {
      buf[i] = 250;
      buf[i + 1] = 250;
      buf[i + 2] = 250;
      buf[i + 3] = 255;
    }
    // Paint dark ink dot at (15, 12)
    const ink = (12 * w + 15) * 4;
    buf[ink] = 20;
    buf[ink + 1] = 20;
    buf[ink + 2] = 40;
    const out = extractSignatureInkRgba(buf, w, h, 175);
    expect(out.width).toBeLessThan(w);
    expect(out.height).toBeLessThan(h);
    expect(out.rgba[3]).toBe(0); // paper background corner transparent
  });

  it("throws clear error on blank white page", () => {
    const white = new Uint8ClampedArray(8 * 8 * 4).fill(255);
    expect(() => extractSignatureInkRgba(white, 8, 8, 175)).toThrow();
  });
});
