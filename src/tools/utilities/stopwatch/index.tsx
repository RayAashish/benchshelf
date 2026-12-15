import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Track elapsed time and record split laps cleanly offline.",
  steps: [
    "Enter or adjust your inputs in step 1.",
    "Review the live preview or run the action.",
    "Copy or save your result locally.",
  ],
  tips: ["Everything works with Wi-Fi turned off.", "Original files remain untouched."],
  goodToKnow: "All generation, decoding, timers, and randomness execute strictly on your computer.",
};

export function Component() {
  return (
    <UtilitiesInteractiveView
      toolId="stopwatch"
      title="Stopwatch"
      description="Track elapsed time and record split laps cleanly offline."
    />
  );
}

export const tool: Tool = {
  id: "stopwatch",
  name: "Stopwatch",
  category: "utilities",
  description: "Track elapsed time and record split laps cleanly offline.",
  status: "ready",

  keywords: ["stopwatch", "lap timer", "chronometer", "elapsed time"],
  guide: GUIDE,
  component: Component,
};
