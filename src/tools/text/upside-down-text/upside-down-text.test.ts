import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Upside Down Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("abc!", "upside-down")).toContain("¡");
    expect(() => styleUnicodeText("", "upside-down")).toThrow();
    expect(styleUnicodeText("hello ".repeat(200), "upside-down").length).toBe(1200);
  });
});
