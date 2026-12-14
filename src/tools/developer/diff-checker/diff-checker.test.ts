import { describe, expect, it } from "vitest";
import { computeTextDiff } from "../../../core/engines/diffEngine";
import { tool } from "./index";

describe("developer/diff-checker", () => {
  it("detects identical, added, and removed lines and words", () => {
    expect(tool.id).toBe("diff-checker");
    const same = computeTextDiff("hello\nworld", "hello\nworld");
    expect(same.identical).toBe(true);

    const changed = computeTextDiff("a\nb\n", "a\nc\n", "lines");
    expect(changed.identical).toBe(false);
    expect(changed.addedCount).toBe(1);
    expect(changed.removedCount).toBe(1);
  });

  it("handles empty inputs and large multiline diffs", () => {
    const empty = computeTextDiff("", "");
    expect(empty.identical).toBe(true);

    const a = Array.from({ length: 1000 }, (_, i) => `line ${i}`).join("\n");
    const b = Array.from({ length: 1000 }, (_, i) => (i === 500 ? "changed" : `line ${i}`)).join(
      "\n"
    );
    const diff = computeTextDiff(a, b, "lines");
    expect(diff.identical).toBe(false);
  });
});
