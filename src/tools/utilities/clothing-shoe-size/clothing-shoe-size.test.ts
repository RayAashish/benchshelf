import { describe, expect, it } from "vitest";
import { SHOE_SIZE_CHART } from "../../../core/engines/extraToolsEngine";
describe("clothing-shoe-size", () => {
  it("ships non-empty offline international shoe conversion rows", () => {
    expect(SHOE_SIZE_CHART.length).toBeGreaterThanOrEqual(6);
    expect(SHOE_SIZE_CHART[0]).toHaveProperty("eu");
  });
});
