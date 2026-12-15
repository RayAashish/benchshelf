import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Look up ISO 8601 week number, day of year, and leap-year status for any date.",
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
      toolId="week-number"
      title="Week Number"
      description="Look up ISO 8601 week number, day of year, and leap-year status for any date."
    />
  );
}

export const tool: Tool = {
  id: "week-number",
  name: "Week Number",
  category: "utilities",
  description: "Look up ISO 8601 week number, day of year, and leap-year status for any date.",
  status: "ready",
  keywords: ["week number", "iso week", "calendar week"],
  guide: GUIDE,
  component: Component,
};
