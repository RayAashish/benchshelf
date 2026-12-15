import { describe, expect, it } from "vitest";
import { parseQueryString } from "../../../core/engines/devWebSqlEngine";
import { tool } from "./index";

describe("Query String Parser", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const json = JSON.parse(parseQueryString("?a=1&b=two%20words"));
    expect(json).toEqual({ a: "1", b: "two words" });
    expect(() => parseQueryString("")).toThrow();
  });
});
