import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Compute running pace per kilometer and per mile plus half/marathon finish projections.",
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
      toolId="pace-calculator"
      title="Running Pace Calculator"
      description="Compute running pace per kilometer and per mile plus half/marathon finish projections."
    />
  );
}

export const tool: Tool = {
  id: "pace-calculator",
  name: "Running Pace Calculator",
  category: "utilities",
  description:
    "Compute running pace per kilometer and per mile plus half/marathon finish projections.",
  status: "ready",
  keywords: ["running pace", "marathon", "5k", "min per km"],
  guide: GUIDE,
  component: Component,
};
