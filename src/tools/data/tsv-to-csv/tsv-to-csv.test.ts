import { describe, expect, it } from "vitest";
import { convertCsvDelimiter } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("TSV to CSV", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = convertCsvDelimiter("name	city\nMaya	Austin, TX", ",");
    expect(out.output).toContain('"Austin, TX"');
    expect(() => convertCsvDelimiter("", ",")).toThrow();
    const big = Array.from({ length: 300 }, () => "x	y	z").join("\n");
    expect(convertCsvDelimiter(big, ",").rowCount).toBe(300);
  });
});
