import { describe, expect, it } from "vitest";
import { parseFlashcards } from "../../../core/engines/extraToolsEngine";
describe("interview-prep-cards", () => {
  it("parses practice prompt pairs cleanly", () => {
    const cards = parseFlashcards("Challenge | Built offline check\nResult | Saved 30%");
    expect(cards.length).toBe(2);
    expect(cards[0].front).toBe("Challenge");
  });
});
