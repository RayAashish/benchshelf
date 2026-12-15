import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear roas calculator figures instantly on your computer.",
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
      toolId="roas-calculator"
      title="ROAS Calculator"
      description="Calculate Return on Ad Spend (ROAS multiple and net revenue over spend)."
    />
  );
}

export const tool: Tool = {
  id: "roas-calculator",
  name: "ROAS Calculator",
  category: "business",
  description: "Calculate Return on Ad Spend (ROAS multiple and net revenue over spend).",
  status: "ready",
  keywords: ["roas", "return on ad spend", "marketing roi", "ads"],
  guide: GUIDE,
  component: Component,
};
