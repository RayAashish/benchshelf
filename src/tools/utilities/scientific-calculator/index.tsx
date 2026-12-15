import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Evaluate trigonometry, roots, logarithms, and powers with a safe offline parser.",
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
      toolId="scientific-calculator"
      title="Scientific Calculator"
      description="Evaluate trigonometry, roots, logarithms, and powers with a safe offline parser."
    />
  );
}

export const tool: Tool = {
  id: "scientific-calculator",
  name: "Scientific Calculator",
  category: "utilities",
  description: "Evaluate trigonometry, roots, logarithms, and powers with a safe offline parser.",
  status: "ready",

  keywords: ["scientific calculator", "math", "trig", "sqrt", "expression"],
  guide: GUIDE,
  component: Component,
};
