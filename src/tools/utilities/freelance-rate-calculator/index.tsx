import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Calculate sustainable freelance hourly and day rates accounting for overhead and taxes.",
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
      toolId="freelance-rate-calculator"
      title="Freelance Rate Calculator"
      description="Calculate sustainable freelance hourly and day rates accounting for overhead and taxes."
    />
  );
}

export const tool: Tool = {
  id: "freelance-rate-calculator",
  name: "Freelance Rate Calculator",
  category: "utilities",
  description:
    "Calculate sustainable freelance hourly and day rates accounting for overhead and taxes.",
  status: "ready",
  keywords: ["freelance rate", "consulting rate", "hourly rate"],
  guide: GUIDE,
  component: Component,
};
