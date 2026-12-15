import { describe, expect, it } from "vitest";
import { mergeCsvColumns } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Merge Columns", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(mergeCsvColumns("f,l,r\nA,B,C")).toContain("A B,C");
    expect(() => mergeCsvColumns("only_one\nval")).toThrow();
    const big = ["a,b", ...Array.from({ length: 300 }, (_, i) => `f${i},l${i}`)].join("\n");
    expect(mergeCsvColumns(big).split("\n").length).toBe(301);
  });
});
