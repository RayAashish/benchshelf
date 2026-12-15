import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute exact Euclidean modulo, remainder, and integer quotient.",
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
      toolId="modulo-calculator"
      title="Modulo Calculator"
      description="Compute exact Euclidean modulo, remainder, and integer quotient."
    />
  );
}

export const tool: Tool = {
  id: "modulo-calculator",
  name: "Modulo Calculator",
  category: "utilities",
  description: "Compute exact Euclidean modulo, remainder, and integer quotient.",
  status: "ready",
  keywords: ["modulo", "remainder", "divmod", "math"],
  guide: GUIDE,
  component: Component,
};
