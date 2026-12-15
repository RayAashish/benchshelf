import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Paragraph Counter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(analyzeText("P1.\n\nP2.").paragraphs).toBe(2);
    expect(analyzeText("").paragraphs).toBe(0);
    expect(analyzeText(Array(300).fill("Paragraph text.").join("\n\n")).paragraphs).toBe(300);
  });
});
