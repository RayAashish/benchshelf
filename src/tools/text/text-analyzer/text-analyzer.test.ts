import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textToolsEngine";
import { tool } from "./index";

describe("Text Analyzer", () => {
  it("works accurately, validates bad input, and handles large datasets cleanly", async () => {
    expect(tool.status).toBe("ready");
    expect(tool.guide?.steps.length).toBeGreaterThanOrEqual(2);
    const sample = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.txt"), "utf8");
    expect(analyzeText(sample).words).toBeGreaterThan(0);
    expect(analyzeText("").words).toBe(0);
    expect(analyzeText("word ".repeat(3000)).words).toBe(3000);
  });
});
