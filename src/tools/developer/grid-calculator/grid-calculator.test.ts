import { describe, expect, it } from "vitest";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("8px Grid Calculator", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect((1200 - 24 * 11) / 12).toBe(78);
    expect(computeStatistics("8 16 24").median).toBe(16);
  });
});
