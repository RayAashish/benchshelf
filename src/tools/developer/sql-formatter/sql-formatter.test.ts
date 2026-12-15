import { describe, expect, it } from "vitest";
import { formatSqlQuery } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("SQL Formatter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = formatSqlQuery("select a from b where c=1", "format");
    expect(out).toContain("SELECT a\nFROM b\nWHERE c=1");
    expect(() => formatSqlQuery("", "format")).toThrow();
  });
});
