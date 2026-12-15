import { describe, expect, it } from "vitest";
import { redactBoxesInRgba } from "../../../core/engines/imageEffectsEngine";
import { classifySensitiveToken } from "../../../core/engines/ocrEngine";
import { tool } from "./index";

describe("Image Redact", () => {
  it("overwrites redacted pixel regions cleanly and classifies sensitive strings", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(classifySensitiveToken("alice@example.com")).toBe("email");
    expect(classifySensitiveToken("555-867-5309")).toBe("phone");
    expect(classifySensitiveToken("hello")).toBeNull();

    const white = new Uint8ClampedArray(10 * 10 * 4).fill(255);
    const redacted = redactBoxesInRgba(
      white,
      10,
      10,
      [{ x: 2, y: 2, width: 4, height: 4 }],
      "solid",
      "#000000"
    );
    const inside = (3 * 10 + 3) * 4;
    expect(redacted[inside]).toBe(0);
    expect(redacted[inside + 1]).toBe(0);
    expect(redacted[0]).toBe(255);
  });

  it("handles zero-area or empty box arrays safely", () => {
    const px = new Uint8ClampedArray(4 * 4 * 4).fill(200);
    const out = redactBoxesInRgba(px, 4, 4, [], "pixelate");
    expect(Array.from(out)).toEqual(Array.from(px));
  });
});
