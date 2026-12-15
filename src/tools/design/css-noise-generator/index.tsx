import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Add calm tactile paper grain using an inline SVG turbulence background.",
  steps: [
    "Tune grain frequency and octaves.",
    "Keep opacity subtle (between 0.08 and 0.22).",
    "Copy or save the CSS data-URI background rule.",
  ],
  tips: [
    "Inline SVG data-URIs load instantly without external image requests.",
    "Use low opacity so body text remains effortless to read.",
  ],
  goodToKnow: "Everything is encoded offline as a self-contained SVG data URI.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="css-noise-generator"
      title="CSS Noise Generator"
      description="Generate a crisp, tiled SVG noise overlay CSS rule for subtle surface texture."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "css-noise-generator",
  name: "CSS Noise Generator",
  category: "design",
  description: "Generate a crisp, tiled SVG noise overlay CSS rule for subtle surface texture.",
  status: "ready",

  keywords: ["noise", "grain", "texture", "svg filter", "css background"],
  guide: GUIDE,
  component: Component,
};
