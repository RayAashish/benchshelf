import { describe, expect, it } from "vitest";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Extract Hashtags", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(extractTextPattern("try #Local #Fast #Local", "hashtags").matches).toEqual([
      "#Local",
      "#Fast",
    ]);
    expect(() => extractTextPattern("", "hashtags")).toThrow();
    expect(extractTextPattern("ok #tag1 ".repeat(300), "hashtags").matches).toEqual(["#tag1"]);
  });
});
