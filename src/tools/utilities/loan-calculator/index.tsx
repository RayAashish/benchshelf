import type { Tool } from "../../../core/types";
import { UtilitiesToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate monthly loan payments, total interest, and total repayment.",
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
      toolId="loan-calculator"
      title="Loan Calculator"
      description="Calculate monthly loan payments, total interest, and total repayment."
    />
  );
}

export const tool: Tool = {
  id: "loan-calculator",
  name: "Loan Calculator",
  category: "utilities",
  description: "Calculate monthly loan payments, total interest, and total repayment.",
  status: "ready",
  keywords: ["loan calculator", "monthly payment", "apr", "debt"],
  guide: GUIDE,
  component: Component,
};
