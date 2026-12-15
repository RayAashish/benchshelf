import { describe, expect, it } from "vitest";
import { flattenJsonObject } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Flatten", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const flat = JSON.parse(flattenJsonObject('{"a":{"b":[10,20]}}'));
    expect(flat["a.b[0]"]).toBe(10);
    expect(() => flattenJsonObject("{bad")).toThrow();
    const nested = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`k${i}`, { v: i }]));
    expect(Object.keys(JSON.parse(flattenJsonObject(JSON.stringify(nested)))).length).toBe(200);
  });
});
