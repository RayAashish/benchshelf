import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Sentence Counter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(analyzeText("One. Two! Three?").sentences).toBe(3);
    expect(analyzeText("").sentences).toBe(0);
    expect(analyzeText("Word. ".repeat(600)).sentences).toBe(600);
  });
});
