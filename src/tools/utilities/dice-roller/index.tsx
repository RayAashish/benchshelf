import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Roll fair d4, d6, d12, d20, or flip a coin using cryptographic randomness.",
  steps: [
    "Enter or adjust your inputs in step 1.",
    "Review the live preview or run the action.",
    "Copy or save your result locally.",
  ],
  tips: ["Everything works with Wi-Fi turned off.", "Original files remain untouched."],
  goodToKnow: "All generation, decoding, timers, and randomness execute strictly on your computer.",
};

export function Component() {
  return (
    <UtilitiesInteractiveView
      toolId="dice-roller"
      title="Dice Roller & Coin Flip"
      description="Roll fair d4, d6, d12, d20, or flip a coin using cryptographic randomness."
    />
  );
}

export const tool: Tool = {
  id: "dice-roller",
  name: "Dice Roller & Coin Flip",
  category: "utilities",
  description: "Roll fair d4, d6, d12, d20, or flip a coin using cryptographic randomness.",
  status: "ready",

  keywords: ["dice", "coin flip", "rng", "d20", "board game"],
  guide: GUIDE,
  component: Component,
};
