import { describe, expect, it } from "vitest";
import { buildCsvChartSvg } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Chart", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const svg = buildCsvChartSvg("Month,Sales\nJan,10\nFeb,25", "bar");
    expect(svg).toContain("<svg");
    expect(() => buildCsvChartSvg("OnlyHeader")).toThrow();
    const big = ["k,v", ...Array.from({ length: 120 }, (_, i) => `r${i},${i}`)].join("\n");
    expect(buildCsvChartSvg(big, "line")).toContain("<polyline");
  });
});
