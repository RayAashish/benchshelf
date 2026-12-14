import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeText } from "../../../core/engines/textLines";
import { tool } from "./index";

describe("text/word-count", () => {
  it("counts words, characters, sentences, and paragraphs accurately", () => {
    expect(tool.id).toBe("word-count");
    const md = fs.readFileSync(path.join(process.cwd(), "tests/fixtures/sample.md"), "utf8");
    const stats = analyzeText(md);
    expect(stats.words).toBeGreaterThan(10);
    expect(stats.paragraphs).toBe(3);

    const exact = analyzeText("Hello world. Second sentence!\n\nNew paragraph.");
    expect(exact).toEqual({
      words: 6,
      characters: 45,
      charactersNoSpaces: 39,
      sentences: 3,
      paragraphs: 2,
      lines: 3,
      readingTimeLabel: "Less than 1 min read",
    });
  });

  it("handles empty text and large 50,000-word inputs cleanly", () => {
    expect(analyzeText("")).toEqual({
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      readingTimeLabel: "0 min read",
    });

    const large = "word ".repeat(50000);
    const res = analyzeText(large);
    expect(res.words).toBe(50000);
    expect(res.readingTimeLabel).toBe("250 min read");
  });
});
