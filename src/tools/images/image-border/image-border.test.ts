import { describe, expect, it } from "vitest";
import { addBorderRgba } from "../../../core/engines/imageEffectsEngine";
import { tool } from "./index";

describe("Image Border", () => {
  it("expands canvas cleanly and fills border colour around pixels", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);

    const inner = new Uint8ClampedArray(4 * 4 * 4).fill(50);
    const framed = addBorderRgba(inner, 4, 4, 3, "#FFFFFF");
    expect(framed.width).toBe(10);
    expect(framed.height).toBe(10);
    expect(framed.rgba[0]).toBe(255);
    const centerIdx = (5 * 10 + 5) * 4;
    expect(framed.rgba[centerIdx]).toBe(50);
  });

  it("clamps border pixels cleanly", () => {
    const px = new Uint8ClampedArray(2 * 2 * 4).fill(10);
    const out = addBorderRgba(px, 2, 2, 0, "#2F5BEA");
    expect(out.width).toBe(4);
  });
});
