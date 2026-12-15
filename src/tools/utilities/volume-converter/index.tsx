import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Convert liters, milliliters, gallons, cups, and fluid ounces.",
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
      toolId="volume-converter"
      title="Volume Converter"
      description="Convert liters, milliliters, gallons, cups, and fluid ounces."
    />
  );
}

export const tool: Tool = {
  id: "volume-converter",
  name: "Volume Converter",
  category: "utilities",
  description: "Convert liters, milliliters, gallons, cups, and fluid ounces.",
  status: "ready",
  keywords: ["volume converter", "liters", "gallons", "cups", "cooking"],
  guide: GUIDE,
  component: Component,
};
