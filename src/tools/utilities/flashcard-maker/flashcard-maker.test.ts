import { describe, expect, it } from "vitest";
import { parseFlashcards } from "../../../core/engines/extraToolsEngine";
describe("flashcard-maker", () => {
  it("parses pipe-separated and CSV flashcard lines cleanly", () => {
    const cards = parseFlashcards("Q1 | A1\nQ2, A2");
    expect(cards).toEqual([
      { front: "Q1", back: "A1" },
      { front: "Q2", back: "A2" },
    ]);
  });
  it("rejects empty decks", () => {
    expect(() => parseFlashcards("   ")).toThrow();
  });
});
