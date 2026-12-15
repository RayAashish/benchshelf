import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeCsv } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Analyzer", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const csv = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.csv"), "utf8");
    const out = analyzeCsv(csv);
    expect(out.rowCount).toBeGreaterThan(0);
    expect(() => analyzeCsv("")).toThrow();
    const big = ["id,val", ...Array.from({ length: 500 }, (_, i) => `${i},${i * 2}`)].join("\n");
    expect(analyzeCsv(big).rowCount).toBe(500);
  });
});
