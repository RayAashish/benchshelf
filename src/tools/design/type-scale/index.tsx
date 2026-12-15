import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Calculate consistent heading and caption sizes from one base size and ratio.",
  steps: [
    "Set your body font size (16px default).",
    "Adjust the ratio slider (1.20 Minor Third to 1.618 Golden Ratio).",
    "Copy the generated CSS font-size tokens.",
  ],
  tips: [
    "1.25 (Major Third) fits dense web apps cleanly.",
    "1.414 or higher adds stronger contrast for marketing hero pages.",
  ],
  goodToKnow: "Pure local math; zero remote requests.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="type-scale"
      title="Type Scale"
      description="Generate modular heading-to-body typography scales using classic typographic ratios."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "type-scale",
  name: "Type Scale",
  category: "design",
  description:
    "Generate modular heading-to-body typography scales using classic typographic ratios.",
  status: "ready",

  keywords: ["type scale", "modular scale", "typography", "font size", "rem", "ratio"],
  guide: GUIDE,
  component: Component,
};
