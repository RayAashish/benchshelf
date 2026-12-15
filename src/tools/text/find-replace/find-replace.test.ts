import { describe, expect, it } from "vitest";
import { findAndReplaceText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Find Replace", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const r = findAndReplaceText("foo bar foo", "foo", "baz");
    expect(r.output).toBe("baz bar baz");
    expect(r.replacements).toBe(2);
    expect(() => findAndReplaceText("", "a", "b")).toThrow();
    expect(findAndReplaceText("a ".repeat(1000), "a", "b").replacements).toBe(1000);
  });
});
