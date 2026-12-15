import { describe, expect, it } from "vitest";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { tool } from "./index";

describe("JSON Validator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(formatJsonText('{"ok":1}', "pretty-2").valid).toBe(true);
    expect(() => formatJsonText('{"ok":1,}', "pretty-2")).toThrow();
    const big = JSON.stringify(Array.from({ length: 500 }, (_, i) => ({ i })));
    expect(formatJsonText(big, "pretty-2").valid).toBe(true);
  });
});
