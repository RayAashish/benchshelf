import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Find mean, median, mode, min, max, sum, and range for any list of numbers.",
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
      toolId="average-calculator"
      title="Average Calculator"
      description="Find mean, median, mode, min, max, sum, and range for any list of numbers."
    />
  );
}

export const tool: Tool = {
  id: "average-calculator",
  name: "Average Calculator",
  category: "utilities",
  description: "Find mean, median, mode, min, max, sum, and range for any list of numbers.",
  status: "ready",
  keywords: ["average", "mean", "median", "mode", "statistics"],
  guide: GUIDE,
  component: Component,
};
