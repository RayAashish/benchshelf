import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Craft realistic card elevation shadows with visual sliders.",
  steps: [
    "Tune horizontal, vertical, blur, and spread sliders.",
    "Set shadow color opacity.",
    "Copy the CSS declaration for your stylesheet.",
  ],
  tips: [
    "Positive Y offset simulates soft overhead light.",
    "Keep blur roughly twice the Y offset for natural softness.",
  ],
  goodToKnow: "Runs completely locally inside the app.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="shadow"
      title="Shadow Generator"
      description="Build layered elevation shadows visually and copy clean CSS rules."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "shadow",
  name: "Shadow Generator",
  category: "design",
  description: "Build layered elevation shadows visually and copy clean CSS rules.",
  status: "ready",

  keywords: ["shadow generator", "elevation", "box shadow", "card shadow"],
  guide: GUIDE,
  component: Component,
};
