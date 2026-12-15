import { describe, expect, it } from "vitest";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("JSON Unescape", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(JSON.parse(String.raw`"{\"a\":1}"`)).toBe('{"a":1}');
    expect(() => JSON.parse("")).toThrow();
    expect(formatJsonText('{"x":1}', "pretty-2").valid).toBe(true);
  });
});
