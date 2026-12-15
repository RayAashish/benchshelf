import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Estimate trip fuel needed and cost from distance, consumption, and local fuel price.",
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
      toolId="fuel-cost-calculator"
      title="Fuel Cost Calculator"
      description="Estimate trip fuel needed and cost from distance, consumption, and local fuel price."
    />
  );
}

export const tool: Tool = {
  id: "fuel-cost-calculator",
  name: "Fuel Cost Calculator",
  category: "utilities",
  description:
    "Estimate trip fuel needed and cost from distance, consumption, and local fuel price.",
  status: "ready",
  keywords: ["fuel cost", "gas calculator", "road trip"],
  guide: GUIDE,
  component: Component,
};
