import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear revenue calculator figures instantly on your computer.",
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
      toolId="revenue-calculator"
      title="Revenue Calculator"
      description="Project gross revenue, refunds, net revenue, and annualized run rate."
    />
  );
}

export const tool: Tool = {
  id: "revenue-calculator",
  name: "Revenue Calculator",
  category: "business",
  description: "Project gross revenue, refunds, net revenue, and annualized run rate.",
  status: "ready",
  keywords: ["revenue", "sales projection", "run rate", "units"],
  guide: GUIDE,
  component: Component,
};
