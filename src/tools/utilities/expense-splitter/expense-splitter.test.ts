import { describe, expect, it } from "vitest";
import { settleGroupExpenses } from "../../../core/engines/extraToolsEngine";
describe("expense-splitter", () => {
  it("computes equal share and minimal transfers cleanly", () => {
    const res = settleGroupExpenses("Alex: 120\nMaya: 30\nSam: 0");
    expect(res.equalShare).toBe(50);
    expect(res.transfers).toEqual([
      { from: "Sam", to: "Alex", amount: 50 },
      { from: "Maya", to: "Alex", amount: 20 },
    ]);
  });
  it("rejects fewer than two people", () => {
    expect(() => settleGroupExpenses("Alex: 50")).toThrow();
  });
});
