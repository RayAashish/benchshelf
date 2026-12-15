import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Calculate Body Mass Index (BMI) and healthy reference weight bounds from height and weight.",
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
      toolId="bmi-calculator"
      title="BMI Calculator"
      description="Calculate Body Mass Index (BMI) and healthy reference weight bounds from height and weight."
    />
  );
}

export const tool: Tool = {
  id: "bmi-calculator",
  name: "BMI Calculator",
  category: "utilities",
  description:
    "Calculate Body Mass Index (BMI) and healthy reference weight bounds from height and weight.",
  status: "ready",
  keywords: ["bmi", "body mass index", "weight range"],
  guide: GUIDE,
  component: Component,
};
