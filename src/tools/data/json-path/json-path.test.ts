import { describe, expect, it } from "vitest";
import { queryJsonPath } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Path", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const res = JSON.parse(queryJsonPath('{"a":{"list":[{"id":7},{"id":9}]}}', "$.a.list[*].id"));
    expect(res).toEqual([7, 9]);
    expect(() => queryJsonPath("bad", "$")).toThrow();
    const big = JSON.stringify({ items: Array.from({ length: 300 }, (_, i) => ({ id: i })) });
    expect(JSON.parse(queryJsonPath(big, "$.items[*].id")).length).toBe(300);
  });
});
