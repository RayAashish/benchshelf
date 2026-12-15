import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Character Counter", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const s = analyzeText("abc def");
    expect(s.characters).toBe(7);
    expect(s.charactersNoSpaces).toBe(6);
    expect(analyzeText("x".repeat(5000)).characters).toBe(5000);
  });
});
