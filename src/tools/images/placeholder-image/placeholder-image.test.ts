import { describe, expect, it } from "vitest";
import { buildPlaceholderSvg } from "../../../core/engines/mockupEngine";
import { tool } from "./index";

describe("Placeholder Image Generator", () => {
  it("renders labelled SVG dimensions safely", () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const svg = buildPlaceholderSvg({
      width: 640,
      height: 360,
      bgColor: "#EAEFFE",
      fgColor: "#2F5BEA",
    });
    expect(svg).toContain('width="640"');
    expect(svg).toContain("640 × 360");
  });

  it("escapes custom label entities cleanly", () => {
    const svg = buildPlaceholderSvg({
      width: 200,
      height: 100,
      bgColor: "#000000",
      fgColor: "#FFFFFF",
      label: "<Tag>",
    });
    expect(svg).not.toContain("<Tag>");
  });
});
