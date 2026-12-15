import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Bubble Text", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("ABC", "bubble")).toBe("ⒶⒷⒸ");
    expect(() => styleUnicodeText("", "bubble")).toThrow();
    expect(styleUnicodeText("abc".repeat(300), "bubble").length).toBe(900);
  });
});
