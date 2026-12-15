import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Estimate how many years it takes to double an amount at any interest rate.",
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
      toolId="rule-of-72"
      title="Rule of 72"
      description="Estimate how many years it takes to double an amount at any interest rate."
    />
  );
}

export const tool: Tool = {
  id: "rule-of-72",
  name: "Rule of 72",
  category: "utilities",
  description: "Estimate how many years it takes to double an amount at any interest rate.",
  status: "ready",
  keywords: ["rule of 72", "doubling time", "investing"],
  guide: GUIDE,
  component: Component,
};
