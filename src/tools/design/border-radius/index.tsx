import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Adjust each corner slider and copy ready CSS border-radius rules.",
  steps: [
    "Choose px or % units.",
    "Move the four corner sliders to shape your box.",
    "Copy or save the generated CSS rule.",
  ],
  tips: [
    "Keep top and bottom symmetrical for clean pill buttons.",
    "Use % units (50%) to turn a square into a circle.",
  ],
  goodToKnow: "Everything renders live on your computer with zero network requests.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="border-radius"
      title="Border Radius"
      description="Round any card or box corners individually with a live CSS preview."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "border-radius",
  name: "Border Radius",
  category: "design",
  description: "Round any card or box corners individually with a live CSS preview.",
  status: "ready",

  keywords: ["border radius", "rounded corners", "css", "corner", "pill"],
  guide: GUIDE,
  component: Component,
};
