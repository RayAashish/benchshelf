import { describe, expect, it } from "vitest";
import { evaluateRegexMatches, tool } from "./index";

describe("developer/regex-tester", () => {
  it("finds global matches and capture groups accurately", () => {
    expect(tool.id).toBe("regex-tester");
    const res = evaluateRegexMatches("(\\w+)=(\\d+)", "g", "a=10 b=20");
    expect(res.error).toBeNull();
    expect(res.matches).toHaveLength(2);
    expect(res.matches[0]).toEqual({ index: 0, text: "a=10", groups: ["a", "10"] });
    expect(res.matches[1]).toEqual({ index: 5, text: "b=20", groups: ["b", "20"] });
  });

  it("handles invalid regex and empty patterns gracefully", () => {
    expect(evaluateRegexMatches("", "g", "abc")).toEqual({ matches: [], error: null });
    const bad = evaluateRegexMatches("[unclosed", "g", "abc");
    expect(bad.error).not.toBeNull();
    expect(bad.matches).toEqual([]);
  });

  it("guards against infinite loops on zero-width matches and large text", () => {
    const big = "x".repeat(50000);
    const res = evaluateRegexMatches("x", "g", big);
    expect(res.matches.length).toBe(1000);
  });
});
