import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear cpm calculator figures instantly on your computer.",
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
      toolId="cpm-calculator"
      title="CPM Calculator"
      description="Calculate Cost Per Mille (CPM, cost per 1,000 impressions) offline."
    />
  );
}

export const tool: Tool = {
  id: "cpm-calculator",
  name: "CPM Calculator",
  category: "business",
  description: "Calculate Cost Per Mille (CPM, cost per 1,000 impressions) offline.",
  status: "ready",
  keywords: ["cpm", "impressions", "ad spend", "marketing"],
  guide: GUIDE,
  component: Component,
};
