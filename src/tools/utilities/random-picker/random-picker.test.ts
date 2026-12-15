import { describe, expect, it } from "vitest";
import { pickRandomItems } from "../../../core/engines/utilitiesInteractiveEngine";
describe("random-picker", () => {
  it("runs local engine logic cleanly", async () => {
    const picks = pickRandomItems("Apple, Banana, Pear", 2);
    expect(new Set(picks).size).toBe(2);
  });
});
