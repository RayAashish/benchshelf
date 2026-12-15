import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Convert between hourly, daily, weekly, monthly, and annual pay schedules.",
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
      toolId="salary-calculator"
      title="Hourly ↔ Annual Salary"
      description="Convert between hourly, daily, weekly, monthly, and annual pay schedules."
    />
  );
}

export const tool: Tool = {
  id: "salary-calculator",
  name: "Hourly ↔ Annual Salary",
  category: "utilities",
  description: "Convert between hourly, daily, weekly, monthly, and annual pay schedules.",
  status: "ready",
  keywords: ["salary", "hourly to annual", "paycheck", "wage"],
  guide: GUIDE,
  component: Component,
};
