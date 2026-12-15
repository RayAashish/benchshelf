import { describe, expect, it } from "vitest";
import { calculateEligibilityMilestones } from "../../../core/engines/extraToolsEngine";
describe("age-eligibility-calculator", () => {
  it("evaluates milestone and custom minimum-age eligibility accurately", () => {
    const res = calculateEligibilityMilestones("2006-03-15", "2026-03-15", 20);
    expect(res.age.years).toBe(20);
    expect(res.customEligible).toBe(true);
    expect(res.milestones.find((m) => m.minAge === 25)?.eligible).toBe(false);
  });
});
