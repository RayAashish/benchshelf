import { describe, expect, it } from "vitest";
import { calculateGpaFromLines } from "../../../core/engines/extraToolsEngine";
describe("gpa-calculator", () => {
  it("computes credit-weighted 4.0 GPA accurately", () => {
    const res = calculateGpaFromLines("A, 3\nB, 3");
    expect(res.gpa).toBe(3.5);
    expect(res.totalCredits).toBe(6);
  });
  it("rejects invalid grade strings", () => {
    expect(() => calculateGpaFromLines("Z+, 3")).toThrow();
  });
});
