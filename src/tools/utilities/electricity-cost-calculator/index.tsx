import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Estimate appliance power usage in kWh and electricity cost per day, month, and year.",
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
      toolId="electricity-cost-calculator"
      title="Electricity Cost Calculator"
      description="Estimate appliance power usage in kWh and electricity cost per day, month, and year."
    />
  );
}

export const tool: Tool = {
  id: "electricity-cost-calculator",
  name: "Electricity Cost Calculator",
  category: "utilities",
  description:
    "Estimate appliance power usage in kWh and electricity cost per day, month, and year.",
  status: "ready",
  keywords: ["electricity cost", "kwh", "watts", "energy bill"],
  guide: GUIDE,
  component: Component,
};
