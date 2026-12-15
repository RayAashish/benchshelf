import { describe, expect, it } from "vitest";
import { splitCsvFirstColumn } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Split Column", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(splitCsvFirstColumn("name,role\nMaya Patel,Dev")).toContain("Maya,Patel,Dev");
    expect(() => splitCsvFirstColumn("")).toThrow();
    const big = ["full", ...Array.from({ length: 250 }, (_, i) => `First${i} Last${i}`)].join("\n");
    expect(splitCsvFirstColumn(big).split("\n").length).toBe(251);
  });
});
