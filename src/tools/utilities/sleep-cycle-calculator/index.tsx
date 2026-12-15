import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Find calmer wake-up or bedtime targets based on 90-minute sleep cycles.",
  steps: [
    "Pick whether you know your wake time or bedtime.",
    "Enter the clock time in 24-hour HH:MM.",
    "Click Run locally to view 6h, 7.5h, and 9h options.",
  ],
  tips: [
    "Includes ~15 minutes average time to fall asleep.",
    "Aim for 5–6 cycles (7.5 to 9 hours) for full rest.",
  ],
  goodToKnow: "Computed offline with zero wellness tracking.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="sleep-cycle-calculator"
      title="Sleep Cycle Calculator"
      description="Suggest optimal bedtimes or wake-up times aligned with natural 90-minute sleep cycles."
    />
  );
}

export const tool: Tool = {
  id: "sleep-cycle-calculator",
  name: "Sleep Cycle Calculator",
  category: "utilities",
  description:
    "Suggest optimal bedtimes or wake-up times aligned with natural 90-minute sleep cycles.",
  status: "ready",

  keywords: ["sleep calculator", "bedtime", "wake time", "rem cycle"],
  guide: GUIDE,
  component: Component,
};
