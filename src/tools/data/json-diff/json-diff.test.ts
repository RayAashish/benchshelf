import { describe, expect, it } from "vitest";
import { jsonDiffReport } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Diff", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const report = jsonDiffReport('{"a":1,"b":2}', '{"b":3,"a":1}');
    expect(report).toContain("~ b: 2 -> 3");
    expect(() => jsonDiffReport("bad", "{}")).toThrow();
    const bigA = JSON.stringify(
      Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`k${i}`, i]))
    );
    expect(jsonDiffReport(bigA, bigA)).toContain("identical");
  });
});
