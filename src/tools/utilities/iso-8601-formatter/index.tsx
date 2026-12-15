import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Convert dates and timestamps to strict ISO 8601 UTC, RFC 2822, and Unix time.",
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
      toolId="iso-8601-formatter"
      title="ISO 8601 Formatter"
      description="Convert dates and timestamps to strict ISO 8601 UTC, RFC 2822, and Unix time."
    />
  );
}

export const tool: Tool = {
  id: "iso-8601-formatter",
  name: "ISO 8601 Formatter",
  category: "utilities",
  description: "Convert dates and timestamps to strict ISO 8601 UTC, RFC 2822, and Unix time.",
  status: "ready",
  keywords: ["iso 8601", "utc format", "timestamp"],
  guide: GUIDE,
  component: Component,
};
