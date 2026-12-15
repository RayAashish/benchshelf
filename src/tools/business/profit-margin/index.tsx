import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear profit margin calculator figures instantly on your computer.",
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
      toolId="profit-margin"
      title="Profit Margin Calculator"
      description="Compute gross and net profit margin after cost of goods and operating expenses."
    />
  );
}

export const tool: Tool = {
  id: "profit-margin",
  name: "Profit Margin Calculator",
  category: "business",
  description: "Compute gross and net profit margin after cost of goods and operating expenses.",
  status: "ready",
  keywords: ["profit margin", "net profit", "cogs", "accounting"],
  guide: GUIDE,
  component: Component,
};
