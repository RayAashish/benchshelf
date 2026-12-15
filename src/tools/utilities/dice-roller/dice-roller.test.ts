import { describe, expect, it } from "vitest";
import { rollDice } from "../../../core/engines/utilitiesInteractiveEngine";
describe("dice-roller", () => {
  it("runs local engine logic cleanly", async () => {
    const r = rollDice(6, 10);
    expect(r.rolls.length).toBe(10);
    expect(r.rolls.every((x) => x >= 1 && x <= 6)).toBe(true);
  });
});
