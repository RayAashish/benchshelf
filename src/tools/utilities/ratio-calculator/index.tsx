import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Simplify any A:B ratio and scale it proportionally to a new width.",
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
      toolId="ratio-calculator"
      title="Ratio Calculator"
      description="Simplify any A:B ratio and scale it proportionally to a new width."
    />
  );
}

export const tool: Tool = {
  id: "ratio-calculator",
  name: "Ratio Calculator",
  category: "utilities",
  description: "Simplify any A:B ratio and scale it proportionally to a new width.",
  status: "ready",
  keywords: ["ratio", "simplify ratio", "scale"],
  guide: GUIDE,
  component: Component,
};
