import { describe, expect, it } from "vitest";
import { planReadingSchedule } from "../../../core/engines/extraToolsEngine";
describe("reading-pace-planner", () => {
  it("computes remaining pages per day and progress percent", () => {
    const res = planReadingSchedule(300, 100, 10);
    expect(res.remainingPages).toBe(200);
    expect(res.pagesPerDay).toBe(20);
    expect(res.progressPercent).toBe(33);
  });
});
