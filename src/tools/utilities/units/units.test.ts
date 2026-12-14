import { describe, expect, it } from "vitest";
import { convertUnitValue } from "../../../core/engines/calculatorEngine";
import { tool } from "./index";

describe("utilities/units", () => {
  it("converts length, weight, temperature, and data sizes accurately", () => {
    expect(tool.id).toBe("units");
    expect(convertUnitValue("length", 1, "km", "m")).toBe(1000);
    expect(convertUnitValue("temperature", 0, "c", "f")).toBe(32);
    expect(convertUnitValue("temperature", 212, "f", "c")).toBeCloseTo(100, 6);
    expect(convertUnitValue("data", 1, "gb", "mb")).toBe(1024);
  });

  it("rejects non-finite values and unknown unit IDs", () => {
    expect(() => convertUnitValue("length", Number.NaN, "m", "km")).toThrow();
    expect(() => convertUnitValue("weight", 5, "unknown", "kg")).toThrow();
  });
});
