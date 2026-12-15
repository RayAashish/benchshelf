import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Small Caps Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("hello", "small-caps")).toBe("ʜᴇʟʟᴏ");
    expect(() => styleUnicodeText("", "small-caps")).toThrow();
    expect(styleUnicodeText("test ".repeat(300), "small-caps").length).toBe(1500);
  });
});
