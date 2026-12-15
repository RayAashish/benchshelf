import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Strikethrough Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("ab", "strikethrough")).toBe("a\u0336b\u0336");
    expect(() => styleUnicodeText("", "strikethrough")).toThrow();
    expect(styleUnicodeText("x".repeat(500), "strikethrough").length).toBe(1000);
  });
});
