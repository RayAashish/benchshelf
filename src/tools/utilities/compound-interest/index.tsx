import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Project investment growth with customizable compounding frequency.",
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
      toolId="compound-interest"
      title="Compound Interest"
      description="Project investment growth with customizable compounding frequency."
    />
  );
}

export const tool: Tool = {
  id: "compound-interest",
  name: "Compound Interest",
  category: "utilities",
  description: "Project investment growth with customizable compounding frequency.",
  status: "ready",
  keywords: ["compound interest", "savings", "interest", "investing"],
  guide: GUIDE,
  component: Component,
};
