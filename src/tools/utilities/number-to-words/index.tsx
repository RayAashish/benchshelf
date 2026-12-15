import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Spell whole integers clearly in plain English words.",
  steps: [
    "Enter or adjust your numbers, dates, or units in step 1.",
    "Review the computed breakdown cards immediately below.",
    "Click Save result if you want a plain-text copy.",
  ],
  tips: [
    "Update any value to compare options side by side.",
    "Works smoothly offline with Wi-Fi turned off.",
  ],
  goodToKnow:
    "Uses standard deterministic formulas on your computer; zero external rate feeds or telemetry.",
};

export function Component() {
  return (
    <UtilitiesToolView
      toolId="number-to-words"
      title="Number to Words"
      description="Spell whole integers clearly in plain English words."
    />
  );
}

export const tool: Tool = {
  id: "number-to-words",
  name: "Number to Words",
  category: "utilities",
  description: "Spell whole integers clearly in plain English words.",
  status: "ready",
  keywords: ["number to words", "spell number", "english words"],
  guide: GUIDE,
  component: Component,
};
