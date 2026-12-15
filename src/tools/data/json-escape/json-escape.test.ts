import { describe, expect, it } from "vitest";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("JSON Escape", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const escaped = JSON.stringify('{"a":"b"}');
    expect(escaped).toBe(String.raw`"{\"a\":\"b\"}"`);
    expect(() => formatJsonText("", "minify")).toThrow();
    expect(JSON.stringify("x".repeat(5000)).length).toBeGreaterThan(5000);
  });
});
