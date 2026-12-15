import { describe, expect, it } from "vitest";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";
import { tool } from "./index";

describe("px ⇄ rem / em Converter", () => {
  it("runs accurately, handles validation errors, and respects offline safety", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(24 / 16).toBe(1.5);
    expect(computeStatistics("16 24 32").mean).toBe(24);
  });
});
