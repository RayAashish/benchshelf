import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Find percentage increase or decrease between an original and new value.",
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
      toolId="percentage-change"
      title="Percentage Change"
      description="Find percentage increase or decrease between an original and new value."
    />
  );
}

export const tool: Tool = {
  id: "percentage-change",
  name: "Percentage Change",
  category: "utilities",
  description: "Find percentage increase or decrease between an original and new value.",
  status: "ready",
  keywords: ["percentage change", "growth percent", "difference"],
  guide: GUIDE,
  component: Component,
};
