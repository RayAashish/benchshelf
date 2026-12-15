import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Add, subtract, multiply, and divide fractions and reduce results to lowest terms.",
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
      toolId="fraction-calculator"
      title="Fraction Calculator"
      description="Add, subtract, multiply, and divide fractions and reduce results to lowest terms."
    />
  );
}

export const tool: Tool = {
  id: "fraction-calculator",
  name: "Fraction Calculator",
  category: "utilities",
  description: "Add, subtract, multiply, and divide fractions and reduce results to lowest terms.",
  status: "ready",
  keywords: ["fraction", "reduce fraction", "numerator", "denominator"],
  guide: GUIDE,
  component: Component,
};
