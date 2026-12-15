import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Estimate future equivalent costs and purchasing power using your chosen inflation rate.",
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
      toolId="inflation-calculator"
      title="Inflation Calculator"
      description="Estimate future equivalent costs and purchasing power using your chosen inflation rate."
    />
  );
}

export const tool: Tool = {
  id: "inflation-calculator",
  name: "Inflation Calculator",
  category: "utilities",
  description:
    "Estimate future equivalent costs and purchasing power using your chosen inflation rate.",
  status: "ready",
  keywords: ["inflation", "purchasing power", "future value"],
  guide: GUIDE,
  component: Component,
};
