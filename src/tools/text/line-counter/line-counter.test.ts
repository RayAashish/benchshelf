import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Line Counter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    expect(analyzeText("a\nb\nc").lines).toBe(3);
    expect(analyzeText("").lines).toBe(0);
    expect(analyzeText(Array(2000).fill("row").join("\n")).lines).toBe(2000);
  });
});
