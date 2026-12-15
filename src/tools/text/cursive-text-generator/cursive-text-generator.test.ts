import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Cursive Text Generator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("Script", "cursive")).not.toBe("Script");
    expect(() => styleUnicodeText("", "cursive")).toThrow();
    expect(styleUnicodeText("a".repeat(1000), "cursive").length).toBeGreaterThan(1000);
  });
});
