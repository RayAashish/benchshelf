import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Split a restaurant or group bill evenly with tax and tip included.",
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
      toolId="split-bill"
      title="Split Bill Calculator"
      description="Split a restaurant or group bill evenly with tax and tip included."
    />
  );
}

export const tool: Tool = {
  id: "split-bill",
  name: "Split Bill Calculator",
  category: "utilities",
  description: "Split a restaurant or group bill evenly with tax and tip included.",
  status: "ready",
  keywords: ["split bill", "group bill", "dinner split"],
  guide: GUIDE,
  component: Component,
};
