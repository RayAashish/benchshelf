import { describe, expect, it } from "vitest";
import { formatSecondsToDuration } from "../../../core/engines/dateTimeEngine";
describe("stopwatch", () => {
  it("runs local engine logic cleanly", async () => {
    expect(formatSecondsToDuration(65)).toBe("00:01:05");
  });
});
