import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Find exact age in years, months, days, total days lived, and next birthday countdown.",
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
      toolId="age-calculator"
      title="Age Calculator"
      description="Find exact age in years, months, days, total days lived, and next birthday countdown."
    />
  );
}

export const tool: Tool = {
  id: "age-calculator",
  name: "Age Calculator",
  category: "utilities",
  description:
    "Find exact age in years, months, days, total days lived, and next birthday countdown.",
  status: "ready",
  keywords: ["age calculator", "birthday", "how old"],
  guide: GUIDE,
  component: Component,
};
