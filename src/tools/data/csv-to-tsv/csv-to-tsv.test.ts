import { describe, expect, it } from "vitest";
import { convertCsvDelimiter } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV To TSV", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = convertCsvDelimiter('a,b\n"1,2",3', "	");
    expect(out.output).toContain("	");
    expect(() => convertCsvDelimiter("", "	")).toThrow();
    const big = Array.from({ length: 300 }, () => "a,b,c").join("\n");
    expect(convertCsvDelimiter(big, "	").rowCount).toBe(300);
  });
});
