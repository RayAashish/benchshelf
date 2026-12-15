import { describe, expect, it } from "vitest";
import { generateRandomNames } from "../../../core/engines/utilitiesInteractiveEngine";
describe("random-name", () => {
  it("runs local engine logic cleanly", async () => {
    expect(generateRandomNames(5).length).toBe(5);
  });
});
