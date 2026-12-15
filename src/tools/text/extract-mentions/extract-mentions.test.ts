import { describe, expect, it } from "vitest";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Extract Mentions", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(extractTextPattern("cc @alex @sam", "mentions").matches).toEqual(["@alex", "@sam"]);
    expect(() => extractTextPattern("", "mentions")).toThrow();
    expect(extractTextPattern("@dev ".repeat(300), "mentions").matches).toEqual(["@dev"]);
  });
});
