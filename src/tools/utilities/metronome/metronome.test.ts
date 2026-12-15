import { describe, expect, it } from "vitest";
import { formatSecondsToDuration } from "../../../core/engines/dateTimeEngine";
describe("metronome", () => {
  it("runs local engine logic cleanly", async () => {
    expect(formatSecondsToDuration(60)).toBe("00:01:00");
  });
});
