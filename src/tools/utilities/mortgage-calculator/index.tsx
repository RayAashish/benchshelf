import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Estimate monthly home loan principal & interest from price and down payment.",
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
      toolId="mortgage-calculator"
      title="Mortgage Calculator"
      description="Estimate monthly home loan principal & interest from price and down payment."
    />
  );
}

export const tool: Tool = {
  id: "mortgage-calculator",
  name: "Mortgage Calculator",
  category: "utilities",
  description: "Estimate monthly home loan principal & interest from price and down payment.",
  status: "ready",
  keywords: ["mortgage", "home loan", "down payment", "housing"],
  guide: GUIDE,
  component: Component,
};
