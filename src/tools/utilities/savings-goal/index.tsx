import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Find how much to set aside each month to reach a savings target on schedule.",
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
      toolId="savings-goal"
      title="Savings Goal Calculator"
      description="Find how much to set aside each month to reach a savings target on schedule."
    />
  );
}

export const tool: Tool = {
  id: "savings-goal",
  name: "Savings Goal Calculator",
  category: "utilities",
  description: "Find how much to set aside each month to reach a savings target on schedule.",
  status: "ready",
  keywords: ["savings goal", "budget", "monthly saving"],
  guide: GUIDE,
  component: Component,
};
