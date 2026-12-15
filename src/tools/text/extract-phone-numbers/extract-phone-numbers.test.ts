import { describe, expect, it } from "vitest";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Extract Phone Numbers", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(
      extractTextPattern("tel +1 555-234-5678", "phones").matches.length
    ).toBeGreaterThanOrEqual(1);
    expect(() => extractTextPattern("", "phones")).toThrow();
    expect(extractTextPattern("555-0199 ".repeat(200), "phones").matches).toHaveLength(1);
  });
});
