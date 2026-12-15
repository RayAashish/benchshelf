import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Measure net profit and Return on Investment (ROI) percentage.",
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
      toolId="roi-calculator"
      title="ROI Calculator"
      description="Measure net profit and Return on Investment (ROI) percentage."
    />
  );
}

export const tool: Tool = {
  id: "roi-calculator",
  name: "ROI Calculator",
  category: "utilities",
  description: "Measure net profit and Return on Investment (ROI) percentage.",
  status: "ready",
  keywords: ["roi", "return on investment", "profit"],
  guide: GUIDE,
  component: Component,
};
