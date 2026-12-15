import { describe, expect, it } from "vitest";
import { formatSecondsToDuration } from "../../../core/engines/dateTimeEngine";
describe("countdown-timer", () => {
  it("runs local engine logic cleanly", async () => {
    expect(formatSecondsToDuration(300)).toBe("00:05:00");
  });
});
