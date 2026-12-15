import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Switch cleanly between 25-minute focus blocks and 5-minute rest breaks.",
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
      toolId="pomodoro-timer"
      title="Pomodoro Timer"
      description="Switch cleanly between 25-minute focus blocks and 5-minute rest breaks."
    />
  );
}

export const tool: Tool = {
  id: "pomodoro-timer",
  name: "Pomodoro Timer",
  category: "utilities",
  description: "Switch cleanly between 25-minute focus blocks and 5-minute rest breaks.",
  status: "ready",

  keywords: ["pomodoro", "focus timer", "study timer", "25 minutes"],
  guide: GUIDE,
  component: Component,
};
