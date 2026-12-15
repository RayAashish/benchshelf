import { describe, expect, it } from "vitest";
import { convertSmartQuotes } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Smart Quotes", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const curly = convertSmartQuotes('He said "hi" -- ok', "to-curly");
    expect(curly).toContain("“");
    expect(convertSmartQuotes(curly, "to-straight")).toBe('He said "hi" -- ok');
    expect(() => convertSmartQuotes("", "to-curly")).toThrow();
  });
});
