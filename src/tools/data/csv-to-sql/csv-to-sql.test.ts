import { describe, expect, it } from "vitest";
import { csvToSql } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("CSV To SQL", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const sql = csvToSql("id,name\n1,O'Neil", "people");
    expect(sql).toContain("CREATE TABLE people");
    expect(sql).toContain("'O''Neil'");
    expect(() => csvToSql("only_header")).toThrow();
    const big = ["id,n", ...Array.from({ length: 250 }, (_, i) => `${i},n${i}`)].join("\n");
    expect(csvToSql(big, "t").split("INSERT INTO").length).toBe(251);
  });
});
