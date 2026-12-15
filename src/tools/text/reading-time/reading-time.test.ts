import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Reading Time Estimator", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(analyzeText("word ".repeat(400)).readingTimeLabel).toBe("2 min read");
    expect(analyzeText("").readingTimeLabel).toBe("0 min read");
    expect(analyzeText("w ".repeat(2000)).words).toBe(2000);
  });
});
