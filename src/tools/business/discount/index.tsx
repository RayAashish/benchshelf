import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear discount calculator figures instantly on your computer.",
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
      toolId="discount"
      title="Discount Calculator"
      description="Compute sale price, stacked discounts, savings, and optional sales tax."
    />
  );
}

export const tool: Tool = {
  id: "discount",
  name: "Discount Calculator",
  category: "business",
  description: "Compute sale price, stacked discounts, savings, and optional sales tax.",
  status: "ready",
  keywords: ["discount", "sale price", "percent off", "savings"],
  guide: GUIDE,
  component: Component,
};
