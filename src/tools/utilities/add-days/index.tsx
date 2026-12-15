import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Add or subtract days, weeks, months, or years from any starting date.",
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
      toolId="add-days"
      title="Add / Subtract Days"
      description="Add or subtract days, weeks, months, or years from any starting date."
    />
  );
}

export const tool: Tool = {
  id: "add-days",
  name: "Add / Subtract Days",
  category: "utilities",
  description: "Add or subtract days, weeks, months, or years from any starting date.",
  status: "ready",
  keywords: ["add days", "date math", "subtract days"],
  guide: GUIDE,
  component: Component,
};
