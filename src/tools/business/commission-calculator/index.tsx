import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear commission calculator figures instantly on your computer.",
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
      toolId="commission-calculator"
      title="Commission Calculator"
      description="Calculate sales commission payout and total pay including base salary."
    />
  );
}

export const tool: Tool = {
  id: "commission-calculator",
  name: "Commission Calculator",
  category: "business",
  description: "Calculate sales commission payout and total pay including base salary.",
  status: "ready",
  keywords: ["commission", "sales payout", "bonus", "percentage"],
  guide: GUIDE,
  component: Component,
};
