import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear markup calculator figures instantly on your computer.",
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
      toolId="markup-calculator"
      title="Markup Calculator"
      description="Set a target markup percentage over cost to find selling price and margin."
    />
  );
}

export const tool: Tool = {
  id: "markup-calculator",
  name: "Markup Calculator",
  category: "business",
  description: "Set a target markup percentage over cost to find selling price and margin.",
  status: "ready",
  keywords: ["markup", "pricing", "cost plus", "retail"],
  guide: GUIDE,
  component: Component,
};
