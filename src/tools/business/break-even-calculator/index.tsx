import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear break-even calculator figures instantly on your computer.",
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
      toolId="break-even-calculator"
      title="Break-even Calculator"
      description="Find how many units you need to sell to cover fixed and variable costs."
    />
  );
}

export const tool: Tool = {
  id: "break-even-calculator",
  name: "Break-even Calculator",
  category: "business",
  description: "Find how many units you need to sell to cover fixed and variable costs.",
  status: "ready",
  keywords: ["break even", "fixed costs", "unit margin", "pricing"],
  guide: GUIDE,
  component: Component,
};
