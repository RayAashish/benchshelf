import { describe, expect, it } from "vitest";
import { analyzeKeywordMatch } from "../../../core/engines/careerEngine";
describe("keyword-match", () => {
  it("scores matched and missing keywords accurately", () => {
    const res = analyzeKeywordMatch(
      "Built React TypeScript SQL dashboards",
      "Seeking React TypeScript GraphQL SQL engineer"
    );
    expect(res.matched).toContain("react");
    expect(res.missing).toContain("graphql");
    expect(res.scorePercent).toBeGreaterThan(40);
  });
  it("rejects empty inputs and handles large JD text cleanly", () => {
    expect(() => analyzeKeywordMatch("", "React")).toThrow();
    const big = "python docker kubernetes analytics ".repeat(500);
    expect(analyzeKeywordMatch(big, big).scorePercent).toBe(100);
  });
});
