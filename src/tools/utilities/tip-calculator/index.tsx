import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate restaurant tips and even per-person splits quickly.",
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
      toolId="tip-calculator"
      title="Tip Calculator"
      description="Calculate restaurant tips and even per-person splits quickly."
    />
  );
}

export const tool: Tool = {
  id: "tip-calculator",
  name: "Tip Calculator",
  category: "utilities",
  description: "Calculate restaurant tips and even per-person splits quickly.",
  status: "ready",
  keywords: ["tip calculator", "gratuity", "restaurant bill"],
  guide: GUIDE,
  component: Component,
};
