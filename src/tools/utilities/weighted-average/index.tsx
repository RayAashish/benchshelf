import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate a weighted average for grades, ratings, or portfolio weights.",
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
      toolId="weighted-average"
      title="Weighted Average"
      description="Calculate a weighted average for grades, ratings, or portfolio weights."
    />
  );
}

export const tool: Tool = {
  id: "weighted-average",
  name: "Weighted Average",
  category: "utilities",
  description: "Calculate a weighted average for grades, ratings, or portfolio weights.",
  status: "ready",
  keywords: ["weighted average", "grades", "weights"],
  guide: GUIDE,
  component: Component,
};
