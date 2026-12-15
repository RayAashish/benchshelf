import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Count business weekdays between two dates while optionally skipping custom holidays.",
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
      toolId="working-days"
      title="Working Days Calculator"
      description="Count business weekdays between two dates while optionally skipping custom holidays."
    />
  );
}

export const tool: Tool = {
  id: "working-days",
  name: "Working Days Calculator",
  category: "utilities",
  description:
    "Count business weekdays between two dates while optionally skipping custom holidays.",
  status: "ready",
  keywords: ["working days", "business days", "weekdays"],
  guide: GUIDE,
  component: Component,
};
