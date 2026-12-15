import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Estimate daily BMR and maintenance calorie targets (TDEE) with the Mifflin-St Jeor equation.",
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
      toolId="calorie-calculator"
      title="Calorie Calculator (TDEE)"
      description="Estimate daily BMR and maintenance calorie targets (TDEE) with the Mifflin-St Jeor equation."
    />
  );
}

export const tool: Tool = {
  id: "calorie-calculator",
  name: "Calorie Calculator (TDEE)",
  category: "utilities",
  description:
    "Estimate daily BMR and maintenance calorie targets (TDEE) with the Mifflin-St Jeor equation.",
  status: "ready",
  keywords: ["calorie", "tdee", "bmr", "nutrition"],
  guide: GUIDE,
  component: Component,
};
