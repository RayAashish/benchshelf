import { describe, expect, it } from "vitest";
import { buildTextFaviconSvg } from "../../../core/engines/mockupEngine";
import { tool } from "./index";

describe("Letter / Emoji Favicon", () => {
  it("builds valid escaped SVG favicons cleanly", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const svg = buildTextFaviconSvg({
      text: "BS",
      bgColor: "#2F5BEA",
      fgColor: "#FFFFFF",
      radiusPercent: 22,
    });
    expect(svg).toContain("<svg");
    expect(svg).toContain("BS</text>");
  });

  it("escapes unsafe angle brackets and defaults blank text cleanly", () => {
    const clean = buildTextFaviconSvg({
      text: "<X>",
      bgColor: "#000000",
      fgColor: "#FFFFFF",
    });
    expect(clean).not.toContain("<X>");
    const blank = buildTextFaviconSvg({
      text: "   ",
      bgColor: "#2F5BEA",
      fgColor: "#FFFFFF",
    });
    expect(blank).toContain("B</text>");
  });
});
