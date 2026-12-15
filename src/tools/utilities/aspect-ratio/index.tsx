import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate screen or photo aspect ratios and corresponding scaled dimensions.",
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
      toolId="aspect-ratio"
      title="Aspect Ratio Calculator"
      description="Calculate screen or photo aspect ratios and corresponding scaled dimensions."
    />
  );
}

export const tool: Tool = {
  id: "aspect-ratio",
  name: "Aspect Ratio Calculator",
  category: "utilities",
  description: "Calculate screen or photo aspect ratios and corresponding scaled dimensions.",
  status: "ready",
  keywords: ["aspect ratio", "16:9", "dimensions", "video size"],
  guide: GUIDE,
  component: Component,
};
