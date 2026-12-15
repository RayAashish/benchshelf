import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear conversion rate calculator figures instantly on your computer.",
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
      toolId="conversion-rate"
      title="Conversion Rate Calculator"
      description="Compute conversion percentage and average visitors per order or sign-up."
    />
  );
}

export const tool: Tool = {
  id: "conversion-rate",
  name: "Conversion Rate Calculator",
  category: "business",
  description: "Compute conversion percentage and average visitors per order or sign-up.",
  status: "ready",
  keywords: ["conversion rate", "funnel", "marketing", "analytics"],
  guide: GUIDE,
  component: Component,
};
