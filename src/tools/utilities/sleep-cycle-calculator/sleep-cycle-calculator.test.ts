import { describe, expect, it } from "vitest";
import { suggestSleepCycles } from "../../../core/engines/extraToolsEngine";
describe("sleep-cycle-calculator", () => {
  it("returns 4, 5, and 6 cycle suggestions", () => {
    const list = suggestSleepCycles("07:00", "wake-at", 15);
    expect(list.length).toBe(3);
    expect(list[1].hours).toBe(7.5);
    expect(list[1].suggestedTime).toBe("11:15 PM");
  });
});
