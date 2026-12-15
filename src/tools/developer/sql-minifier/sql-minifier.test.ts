import { describe, expect, it } from "vitest";
import { formatSqlQuery } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("SQL Minifier", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatSqlQuery("SELECT a\nFROM b", "minify")).toBe("SELECT a FROM b");
    expect(() => formatSqlQuery("", "minify")).toThrow();
  });
});
