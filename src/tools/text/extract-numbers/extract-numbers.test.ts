import { describe, expect, it } from "vitest";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Extract Numbers", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(extractTextPattern("a 12 b -3.5 c 12", "numbers").matches).toEqual(["12", "-3.5"]);
    expect(() => extractTextPattern("", "numbers")).toThrow();
    expect(extractTextPattern("100 200 ".repeat(300), "numbers").matches).toHaveLength(2);
  });
});
