import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate Compound Annual Growth Rate (CAGR) over any multi-year span.",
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
      toolId="cagr-calculator"
      title="CAGR Calculator"
      description="Calculate Compound Annual Growth Rate (CAGR) over any multi-year span."
    />
  );
}

export const tool: Tool = {
  id: "cagr-calculator",
  name: "CAGR Calculator",
  category: "utilities",
  description: "Calculate Compound Annual Growth Rate (CAGR) over any multi-year span.",
  status: "ready",
  keywords: ["cagr", "compound annual growth", "investing"],
  guide: GUIDE,
  component: Component,
};
