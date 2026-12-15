import type { Tool } from "../../../core/types";
import { UtilitiesInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Run a quiet local countdown timer for cooking, study, or presentations.",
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
      toolId="countdown-timer"
      title="Countdown"
      description="Run a quiet local countdown timer for cooking, study, or presentations."
    />
  );
}

export const tool: Tool = {
  id: "countdown-timer",
  name: "Countdown",
  category: "utilities",
  description: "Run a quiet local countdown timer for cooking, study, or presentations.",
  status: "ready",

  keywords: ["countdown", "timer", "alarm", "minutes"],
  guide: GUIDE,
  component: Component,
};
