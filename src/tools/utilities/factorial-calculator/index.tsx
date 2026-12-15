import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute exact whole-number factorials (0! through 500!) without precision loss.",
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
      toolId="factorial-calculator"
      title="Factorial Calculator"
      description="Compute exact whole-number factorials (0! through 500!) without precision loss."
    />
  );
}

export const tool: Tool = {
  id: "factorial-calculator",
  name: "Factorial Calculator",
  category: "utilities",
  description: "Compute exact whole-number factorials (0! through 500!) without precision loss.",
  status: "ready",
  keywords: ["factorial", "bigint", "combinatorics", "n!"],
  guide: GUIDE,
  component: Component,
};
