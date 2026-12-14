import { describe, expect, it } from "vitest";
import { parseColorString } from "../../../core/engines/colorEngine";
import { tool } from "./index";

describe("design/color", () => {
  it("converts HEX, RGB, and HSL inputs accurately", () => {
    expect(tool.id).toBe("color");
    const fromHex = parseColorString("#2F5BEA");
    expect(fromHex.r).toBe(47);
    expect(fromHex.g).toBe(91);
    expect(fromHex.b).toBe(234);
    expect(fromHex.rgbCss).toBe("rgb(47, 91, 234)");
    expect(fromHex.contrastOnWhite).toBeGreaterThan(4.5);

    const fromRgb = parseColorString("rgb(255, 255, 255)");
    expect(fromRgb.hex).toBe("#FFFFFF");
    expect(fromRgb.contrastOnBlack).toBe(21);

    const fromHsl = parseColorString("hsl(0, 100%, 50%)");
    expect(fromHsl.hex).toBe("#FF0000");
  });

  it("rejects empty or invalid color strings", () => {
    expect(() => parseColorString("")).toThrow();
    expect(() => parseColorString("not-a-color")).toThrow();
  });
});
