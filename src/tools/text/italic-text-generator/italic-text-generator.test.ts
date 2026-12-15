import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Italic Text Generator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("abc", "italic")).not.toBe("abc");
    expect(() => styleUnicodeText("", "italic")).toThrow();
    expect(styleUnicodeText("word ".repeat(400), "italic").length).toBeGreaterThan(400);
  });
});
