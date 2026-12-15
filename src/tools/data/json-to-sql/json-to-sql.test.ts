import { describe, expect, it } from "vitest";
import { jsonToSql } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON to SQL", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(jsonToSql('[{"id":1,"name":"Ada"}]', "devs")).toContain("INSERT INTO devs");
    expect(() => jsonToSql("[]")).toThrow();
    const big = JSON.stringify(Array.from({ length: 200 }, (_, i) => ({ id: i, n: `u${i}` })));
    expect(jsonToSql(big, "rows").split("INSERT INTO").length).toBe(201);
  });
});
