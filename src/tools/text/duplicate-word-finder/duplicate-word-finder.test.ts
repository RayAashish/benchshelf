import { describe, expect, it } from "vitest";
import { findDuplicateWords } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Duplicate Word Finder", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(findDuplicateWords("fast fast local")).toContain("fast: 2 times");
    expect(() => findDuplicateWords("")).toThrow();
    expect(findDuplicateWords("word ".repeat(500))).toContain("word: 500 times");
  });
});
