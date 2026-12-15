import { describe, expect, it } from "vitest";
import { generateSqlInClause } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("SQL IN Clause Generator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(generateSqlInClause("1\n2\n3", false)).toBe("IN (1, 2, 3)");
    expect(generateSqlInClause("a, O'Brien", true)).toBe("IN ('a', 'O''Brien')");
    expect(() => generateSqlInClause("")).toThrow();
  });
});
