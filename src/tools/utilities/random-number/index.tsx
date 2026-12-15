import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Pick random whole integers within any range on your computer.",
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
      toolId="random-number"
      title="Random Number Generator"
      description="Pick random whole integers within any range on your computer."
    />
  );
}

export const tool: Tool = {
  id: "random-number",
  name: "Random Number Generator",
  category: "utilities",
  description: "Pick random whole integers within any range on your computer.",
  status: "ready",

  keywords: ["random number", "rng", "integer", "raffle"],
  guide: GUIDE,
  component: Component,
};
