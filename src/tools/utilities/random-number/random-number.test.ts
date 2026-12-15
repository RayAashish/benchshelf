import { describe, expect, it } from "vitest";
import { generateRandomNumbers } from "../../../core/engines/utilitiesInteractiveEngine";
describe("random-number", () => {
  it("runs local engine logic cleanly", async () => {
    const uniq = generateRandomNumbers(1, 20, 10, true);
    expect(new Set(uniq).size).toBe(10);
  });
});
