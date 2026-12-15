import { describe, expect, it } from "vitest";
import { evaluateScientificExpression } from "../../../core/engines/utilitiesMathEngine";
describe("scientific-calculator", () => {
  it("runs local engine logic cleanly", async () => {
    expect(evaluateScientificExpression("sqrt(144) + 2^3")).toBe(20);
    expect(() => evaluateScientificExpression("1 / 0")).toThrow();
  });
});
