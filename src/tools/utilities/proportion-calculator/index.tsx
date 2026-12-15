import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Solve missing ratios of the form A / B = C / D accurately.",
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
      toolId="proportion-calculator"
      title="Proportion Calculator"
      description="Solve missing ratios of the form A / B = C / D accurately."
    />
  );
}

export const tool: Tool = {
  id: "proportion-calculator",
  name: "Proportion Calculator",
  category: "utilities",
  description: "Solve missing ratios of the form A / B = C / D accurately.",
  status: "ready",
  keywords: ["proportion", "cross multiply", "ratio solver"],
  guide: GUIDE,
  component: Component,
};
