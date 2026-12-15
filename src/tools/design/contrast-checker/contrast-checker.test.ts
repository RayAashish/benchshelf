import { describe, expect, it } from "vitest";
import { checkWcagContrast } from "../../../core/engines/designEngine";
describe("contrast-checker", () => {
  it("computes high contrast AA/AAA pass on dark ink and light paper", () => {
    const res = checkWcagContrast("#1B1B1A", "#F7F6F3");
    expect(res.ratio).toBeGreaterThan(15);
    expect(res.aaNormal).toBe(true);
    expect(res.aaaNormal).toBe(true);
  });
  it("fails invalid color strings and flags low contrast pairs", () => {
    expect(() => checkWcagContrast("not-a-color", "#FFFFFF")).toThrow();
    expect(checkWcagContrast("#BBBBBB", "#FFFFFF").aaNormal).toBe(false);
  });
});
