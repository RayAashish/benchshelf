import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute natural log (ln), log base 10, log base 2, and custom-base logarithms.",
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
      toolId="logarithm-calculator"
      title="Logarithm Calculator"
      description="Compute natural log (ln), log base 10, log base 2, and custom-base logarithms."
    />
  );
}

export const tool: Tool = {
  id: "logarithm-calculator",
  name: "Logarithm Calculator",
  category: "utilities",
  description: "Compute natural log (ln), log base 10, log base 2, and custom-base logarithms.",
  status: "ready",
  keywords: ["logarithm", "ln", "log10", "log2"],
  guide: GUIDE,
  component: Component,
};
