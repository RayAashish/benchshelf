import { describe, expect, it } from "vitest";
import { findRepeatedPhrases } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Repeated Phrase Finder", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(findRepeatedPhrases("local tools work local tools fast", 2)).toContain(
      '"local tools" (2 times)'
    );
    expect(() => findRepeatedPhrases("")).toThrow();
    expect(findRepeatedPhrases("one two ".repeat(300), 2)).toContain("one two");
  });
});
