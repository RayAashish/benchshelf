import { describe, expect, it } from "vitest";
import { formatCsvTable } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Formatter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const tbl = formatCsvTable("Name,Age\nAlice,30");
    expect(tbl).toContain("---");
    expect(() => formatCsvTable("")).toThrow();
    const big = ["c1,c2", ...Array.from({ length: 200 }, (_, i) => `row${i},${i}`)].join("\n");
    expect(formatCsvTable(big).split("\n").length).toBe(202);
  });
});
