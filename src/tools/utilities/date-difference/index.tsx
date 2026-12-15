import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Count exact days, weeks, and approximate months between any two calendar dates.",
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
      toolId="date-difference"
      title="Date Difference"
      description="Count exact days, weeks, and approximate months between any two calendar dates."
    />
  );
}

export const tool: Tool = {
  id: "date-difference",
  name: "Date Difference",
  category: "utilities",
  description: "Count exact days, weeks, and approximate months between any two calendar dates.",
  status: "ready",
  keywords: ["date difference", "days between", "calendar"],
  guide: GUIDE,
  component: Component,
};
