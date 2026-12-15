import { describe, expect, it } from "vitest";
import { calculateTypeScale } from "../../../core/engines/designEngine";
describe("type-scale", () => {
  it("computes modular type steps above and below base", () => {
    const rows = calculateTypeScale({ basePx: 16, ratio: 1.25 });
    const baseRow = rows.find((r) => r.token === "text-base");
    expect(baseRow?.px).toBe(16);
    expect(baseRow?.rem).toBe(1);
    expect(rows[0].px).toBeGreaterThan(rows[rows.length - 1].px);
  });
});
