import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear cpc calculator figures instantly on your computer.",
  steps: [
    "Enter your numbers into the labeled fields.",
    "Review the updated result cards live.",
    "Save a text summary if you want a record.",
  ],
  tips: [
    "Update any field to test different pricing or budget scenarios.",
    "All values stay offline.",
  ],
  goodToKnow: "Uses standard accounting and marketing formulas locally.",
};

export function Component() {
  return (
    <BusinessToolView
      toolId="cpc-calculator"
      title="CPC Calculator"
      description="Calculate Cost Per Click (CPC) from your advertising spend and click volume."
    />
  );
}

export const tool: Tool = {
  id: "cpc-calculator",
  name: "CPC Calculator",
  category: "business",
  description: "Calculate Cost Per Click (CPC) from your advertising spend and click volume.",
  status: "ready",
  keywords: ["cpc", "cost per click", "ads", "marketing"],
  guide: GUIDE,
  component: Component,
};
