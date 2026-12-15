import { describe, expect, it } from "vitest";
import { formatSecondsToDuration } from "../../../core/engines/dateTimeEngine";
describe("pomodoro-timer", () => {
  it("runs local engine logic cleanly", async () => {
    expect(formatSecondsToDuration(1500)).toBe("00:25:00");
  });
});
