import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate arbitrary powers, square roots, and cube roots offline.",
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
      toolId="exponent-calculator"
      title="Exponent & Root Calculator"
      description="Calculate arbitrary powers, square roots, and cube roots offline."
    />
  );
}

export const tool: Tool = {
  id: "exponent-calculator",
  name: "Exponent & Root Calculator",
  category: "utilities",
  description: "Calculate arbitrary powers, square roots, and cube roots offline.",
  status: "ready",
  keywords: ["exponent", "power", "square root", "cube root"],
  guide: GUIDE,
  component: Component,
};
