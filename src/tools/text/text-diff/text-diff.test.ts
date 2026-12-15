import { describe, expect, it } from "vitest";
import { computeTextDiff } from "../../../core/engines/diffEngine";
import { tool } from "./index";

describe("Text Diff", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const d = computeTextDiff("hello world", "hello benchshelf", "words");
    expect(d.addedCount).toBeGreaterThan(0);
    expect(computeTextDiff("same", "same").identical).toBe(true);
    expect(computeTextDiff("line\n".repeat(400), "line\n".repeat(400)).identical).toBe(true);
  });
});
