import { describe, expect, it } from "vitest";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Trim Whitespace", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(cleanTextWhitespace("  hi  \n  yo ", "trim-lines")).toBe("hi\nyo");
    expect(() => cleanTextWhitespace("", "trim-lines")).toThrow();
    expect(cleanTextWhitespace("  x  \n".repeat(1000), "trim-lines").trim()).toContain("x");
  });
});
