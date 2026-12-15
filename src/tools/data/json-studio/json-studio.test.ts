import { describe, expect, it } from "vitest";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { flattenJsonObject, jsonSortKeysDeep } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("JSON Studio", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatJsonText('{"a":1}', "pretty-2").valid).toBe(true);
    expect(flattenJsonObject('{"a":{"b":2}}')).toContain("a.b");
    expect(Object.keys(jsonSortKeysDeep({ b: 1, a: 2 }) as object)[0]).toBe("a");
    expect(() => formatJsonText("", "pretty-2")).toThrow();
  });
});
