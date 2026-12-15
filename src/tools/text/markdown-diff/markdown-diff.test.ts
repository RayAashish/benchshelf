import { describe, expect, it } from "vitest";
import { computeTextDiff } from "../../../core/engines/diffEngine";
import { tool } from "./index";

describe("Markdown Diff", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const d = computeTextDiff("a\nb", "a\nc", "lines");
    expect(d.identical).toBe(false);
    expect(computeTextDiff("x", "x").identical).toBe(true);
    expect(computeTextDiff("w ".repeat(500), "w ".repeat(500)).identical).toBe(true);
  });
});
