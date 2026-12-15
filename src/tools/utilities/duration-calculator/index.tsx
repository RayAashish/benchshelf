import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Add or subtract HH:MM:SS video, audio, or time-log durations cleanly.",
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
      toolId="duration-calculator"
      title="Duration Calculator"
      description="Add or subtract HH:MM:SS video, audio, or time-log durations cleanly."
    />
  );
}

export const tool: Tool = {
  id: "duration-calculator",
  name: "Duration Calculator",
  category: "utilities",
  description: "Add or subtract HH:MM:SS video, audio, or time-log durations cleanly.",
  status: "ready",
  keywords: ["duration calculator", "time add", "hhmmss"],
  guide: GUIDE,
  component: Component,
};
