import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Practice vocabulary, formulas, or exam concepts using local interactive flashcards.",
  steps: [
    "Type or paste 'Question | Answer' rows one per line.",
    "Click the card to flip between Front and Back.",
    "Step forward and back using Previous and Next.",
  ],
  tips: [
    "Supports '|', tab, or comma separators cleanly.",
    "Great for quick pre-exam review with Wi-Fi off.",
  ],
  goodToKnow: "Decks remain strictly local.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="flashcard-maker"
      title="Study Flashcards"
      description="Create interactive study flashcards from 'Question | Answer' rows and flip through offline."
    />
  );
}

export const tool: Tool = {
  id: "flashcard-maker",
  name: "Study Flashcards",
  category: "utilities",
  description:
    "Create interactive study flashcards from 'Question | Answer' rows and flip through offline.",
  status: "ready",
  accepts: [".txt", ".csv"],
  keywords: ["flashcards", "study cards", "quiz", "memory practice", "revision"],
  guide: GUIDE,
  component: Component,
};
