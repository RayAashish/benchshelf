import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "View live local times across major global cities offline using your computer's clock.",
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
      toolId="world-clock"
      title="World Clock"
      description="View live local times across major global cities offline using your computer's clock."
    />
  );
}

export const tool: Tool = {
  id: "world-clock",
  name: "World Clock",
  category: "utilities",
  description:
    "View live local times across major global cities offline using your computer's clock.",
  status: "ready",
  keywords: ["world clock", "time zones", "city clocks"],
  guide: GUIDE,
  component: Component,
};
