import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Inspect pixel count, megapixels, aspect ratio, and HD/4K tier from width and height.",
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
      toolId="resolution-calculator"
      title="Resolution Calculator"
      description="Inspect pixel count, megapixels, aspect ratio, and HD/4K tier from width and height."
    />
  );
}

export const tool: Tool = {
  id: "resolution-calculator",
  name: "Resolution Calculator",
  category: "utilities",
  description:
    "Inspect pixel count, megapixels, aspect ratio, and HD/4K tier from width and height.",
  status: "ready",
  keywords: ["resolution", "megapixels", "4k", "1080p"],
  guide: GUIDE,
  component: Component,
};
