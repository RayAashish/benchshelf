import { describe, expect, it } from "vitest";
import { unflattenJsonObject } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Unflatten", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = JSON.parse(unflattenJsonObject('{"a.b[0]":9}'));
    expect(out.a.b[0]).toBe(9);
    expect(() => unflattenJsonObject("[1,2]")).toThrow();
    const flat = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`g${i}.v`, i]));
    expect(Object.keys(JSON.parse(unflattenJsonObject(JSON.stringify(flat)))).length).toBe(200);
  });
});
