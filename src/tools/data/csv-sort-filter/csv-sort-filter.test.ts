import { describe, expect, it } from "vitest";
import { sortFilterCsv } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Sort Filter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const sorted = sortFilterCsv("n,s\nb,20\na,5", { columnIndex: 1, order: "asc" });
    expect(sorted.indexOf("a,5")).toBeLessThan(sorted.indexOf("b,20"));
    expect(() => sortFilterCsv("", {})).toThrow();
    const big = ["k,v", ...Array.from({ length: 300 }, (_, i) => `x,${300 - i}`)].join("\n");
    expect(sortFilterCsv(big, { columnIndex: 1 }).split("\n")[1]).toBe("x,1");
  });
});
