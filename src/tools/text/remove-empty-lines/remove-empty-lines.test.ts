import { describe, expect, it } from "vitest";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Remove Empty Lines", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(cleanTextWhitespace("a\n\n \nb", "remove-empty-lines")).toBe("a\nb");
    expect(() => cleanTextWhitespace("", "remove-empty-lines")).toThrow();
    expect(cleanTextWhitespace("a\n\n".repeat(1000), "remove-empty-lines").split("\n").length).toBe(
      1000
    );
  });
});
