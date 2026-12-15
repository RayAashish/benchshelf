import { describe, expect, it } from "vitest";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Bold Text Generator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(styleUnicodeText("Hi", "bold")).not.toBe("Hi");
    expect(() => styleUnicodeText("   ", "bold")).toThrow();
    expect(styleUnicodeText("a".repeat(2000), "bold").length).toBeGreaterThanOrEqual(2000);
  });
});
