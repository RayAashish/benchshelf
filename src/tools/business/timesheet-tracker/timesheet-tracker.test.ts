import { describe, expect, it } from "vitest";
import { calculateWeeklyTimesheet } from "../../../core/engines/extraToolsEngine";
describe("timesheet-tracker", () => {
  it("computes regular and 1.5x overtime pay cleanly", () => {
    const res = calculateWeeklyTimesheet([10, 10, 10, 10, 6, 0, 0], 20, 40);
    expect(res.totalHours).toBe(46);
    expect(res.overtimeHours).toBe(6);
    expect(res.totalPay).toBe(980);
  });
});
