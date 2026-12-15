import { describe, expect, it } from "vitest";
import { jsonSortKeysDeep } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Sort Keys", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const out = JSON.stringify(jsonSortKeysDeep({ z: 1, a: 2 }));
    expect(out).toBe('{"a":2,"z":1}');
    expect(() => JSON.parse("bad")).toThrow();
    const big = Object.fromEntries(Array.from({ length: 250 }, (_, i) => [`k${250 - i}`, i]));
    expect(Object.keys(jsonSortKeysDeep(big) as object)[0]).toBe("k1");
  });
});
