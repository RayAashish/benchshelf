import { describe, expect, it } from "vitest";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Text Cleaner", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(cleanTextWhitespace("  a   b \n\n  c  ", "full-clean")).toBe("a b\nc");
    expect(() => cleanTextWhitespace("", "full-clean")).toThrow();
    expect(cleanTextWhitespace(" a  b \n\n".repeat(500), "full-clean").split("\n").length).toBe(
      500
    );
  });
});
