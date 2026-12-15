import type { Tool } from "../../../core/types";
import { BusinessToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute clear ctr calculator figures instantly on your computer.",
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
      toolId="ctr-calculator"
      title="CTR Calculator"
      description="Calculate Click-Through Rate (CTR) percentage from clicks and impressions."
    />
  );
}

export const tool: Tool = {
  id: "ctr-calculator",
  name: "CTR Calculator",
  category: "business",
  description: "Calculate Click-Through Rate (CTR) percentage from clicks and impressions.",
  status: "ready",
  keywords: ["ctr", "click through rate", "ads", "marketing"],
  guide: GUIDE,
  component: Component,
};
