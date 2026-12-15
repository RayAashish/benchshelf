import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Look up common shoe size equivalents across CM, US, UK, and EU systems.",
  steps: [
    "Scan down the centimeter foot length column.",
    "Match US Women, US Men, UK, or EU equivalents.",
    "Check brand-specific fit notes before ordering.",
  ],
  tips: [
    "Sizing varies slightly between athletic and dress footwear brands.",
    "CM length is the most reliable cross-brand anchor.",
  ],
  goodToKnow: "Reference data bundled offline.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="clothing-shoe-size"
      title="Shoe Size Chart"
      description="Compare standard CM foot length alongside US Women, US Men, UK, and EU shoe sizes offline."
    />
  );
}

export const tool: Tool = {
  id: "clothing-shoe-size",
  name: "Shoe Size Chart",
  category: "utilities",
  description:
    "Compare standard CM foot length alongside US Women, US Men, UK, and EU shoe sizes offline.",
  status: "ready",

  keywords: ["shoe size", "us eu uk", "cm size chart", "clothing size"],
  guide: GUIDE,
  component: Component,
};
