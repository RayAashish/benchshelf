import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear margin calculator figures instantly on your computer.",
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
      toolId="margin"
      title="Margin Calculator"
      description="Calculate gross profit, gross margin percentage, and equivalent markup."
    />
  );
}

export const tool: Tool = {
  id: "margin",
  name: "Margin Calculator",
  category: "business",
  description: "Calculate gross profit, gross margin percentage, and equivalent markup.",
  status: "ready",
  keywords: ["gross margin", "profit", "selling price", "retail"],
  guide: GUIDE,
  component: Component,
};
