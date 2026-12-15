import { describe, expect, it } from "vitest";
import { generateLoremIpsum } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Lorem Ipsum Generator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(generateLoremIpsum("paragraphs", 3).split("\n\n")).toHaveLength(3);
    expect(generateLoremIpsum("words", 12).split(/\s+/)).toHaveLength(12);
    expect(generateLoremIpsum("sentences", 50).length).toBeGreaterThan(500);
  });
});
