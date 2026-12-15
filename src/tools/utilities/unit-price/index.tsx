import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Compare two package sizes by unit price to see which one costs less per gram, ml, or item.",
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
      toolId="unit-price"
      title="Unit Price Comparison"
      description="Compare two package sizes by unit price to see which one costs less per gram, ml, or item."
    />
  );
}

export const tool: Tool = {
  id: "unit-price",
  name: "Unit Price Comparison",
  category: "utilities",
  description:
    "Compare two package sizes by unit price to see which one costs less per gram, ml, or item.",
  status: "ready",
  keywords: ["unit price", "grocery comparison", "best value"],
  guide: GUIDE,
  component: Component,
};
