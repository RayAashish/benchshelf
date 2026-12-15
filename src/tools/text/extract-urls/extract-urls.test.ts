import { describe, expect, it } from "vitest";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Extract Urls", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(extractTextPattern("go https://example.com/a", "urls").matches).toEqual([
      "https://example.com/a",
    ]);
    expect(() => extractTextPattern("", "urls")).toThrow();
    expect(extractTextPattern("https://example.com ".repeat(300), "urls").matches).toHaveLength(1);
  });
});
