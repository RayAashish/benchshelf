import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Convert meeting times offline across world IANA time zones built into your system.",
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
      toolId="timezone-converter"
      title="Time Zone Converter"
      description="Convert meeting times offline across world IANA time zones built into your system."
    />
  );
}

export const tool: Tool = {
  id: "timezone-converter",
  name: "Time Zone Converter",
  category: "utilities",
  description: "Convert meeting times offline across world IANA time zones built into your system.",
  status: "ready",
  keywords: ["timezone converter", "world time", "meeting planner"],
  guide: GUIDE,
  component: Component,
};
