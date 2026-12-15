import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Add hours and minutes to a clock time and see any day rollover clearly.",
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
      toolId="time-calculator"
      title="Time Calculator"
      description="Add hours and minutes to a clock time and see any day rollover clearly."
    />
  );
}

export const tool: Tool = {
  id: "time-calculator",
  name: "Time Calculator",
  category: "utilities",
  description: "Add hours and minutes to a clock time and see any day rollover clearly.",
  status: "ready",
  keywords: ["time calculator", "clock math", "hours ahead"],
  guide: GUIDE,
  component: Component,
};
