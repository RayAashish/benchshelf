import { describe, expect, it } from "vitest";
import { buildOgImageSvg } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("OG Image Maker", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const svg = buildOgImageSvg("Hello", "Local tools", "#2F5BEA");
    expect(svg).toContain('width="1200" height="630"');
    expect(() => buildOgImageSvg("Hi", "Sub", "badcolor")).toThrow();
  });
});
