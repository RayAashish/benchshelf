import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Estimate systematic monthly investment plan returns offline.",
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
      toolId="sip-calculator"
      title="SIP Calculator"
      description="Estimate systematic monthly investment plan returns offline."
    />
  );
}

export const tool: Tool = {
  id: "sip-calculator",
  name: "SIP Calculator",
  category: "utilities",
  description: "Estimate systematic monthly investment plan returns offline.",
  status: "ready",
  keywords: ["sip", "monthly investment", "mutual fund", "savings"],
  guide: GUIDE,
  component: Component,
};
