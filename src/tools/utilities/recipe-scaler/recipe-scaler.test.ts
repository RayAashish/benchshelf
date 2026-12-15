import { describe, expect, it } from "vitest";
import { scaleRecipeText } from "../../../core/engines/extraToolsEngine";
describe("recipe-scaler", () => {
  it("scales decimals, ASCII fractions, and Unicode fractions", () => {
    const res = scaleRecipeText("2 cups flour\n1/2 cup sugar\n½ tsp salt", 2);
    expect(res).toBe("4 cups flour\n1 cup sugar\n1 tsp salt");
  });
  it("rejects empty recipes or zero scale", () => {
    expect(() => scaleRecipeText("", 2)).toThrow();
    expect(() => scaleRecipeText("1 egg", 0)).toThrow();
  });
});
