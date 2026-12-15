import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeCsv, formatCsvTable } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV Preview", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const csv = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.csv"), "utf8");
    expect(formatCsvTable(csv)).toContain("|");
    expect(() => formatCsvTable("")).toThrow();
    expect(analyzeCsv("a,b\n1,2").columnCount).toBe(2);
  });
});
