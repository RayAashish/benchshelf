import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Describe how far apart two timestamps are in plain words such as 'in 17 days'.",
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
      toolId="relative-time"
      title="Relative Time"
      description="Describe how far apart two timestamps are in plain words such as 'in 17 days'."
    />
  );
}

export const tool: Tool = {
  id: "relative-time",
  name: "Relative Time",
  category: "utilities",
  description: "Describe how far apart two timestamps are in plain words such as 'in 17 days'.",
  status: "ready",
  keywords: ["relative time", "time ago", "countdown words"],
  guide: GUIDE,
  component: Component,
};
