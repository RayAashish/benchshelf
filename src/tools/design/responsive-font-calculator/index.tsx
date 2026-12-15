import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute an exact CSS clamp(min, preferred, max) rule without manual algebra.",
  steps: [
    "Enter minimum and maximum font sizes in pixels.",
    "Set your mobile and desktop viewport widths.",
    "Copy the responsive clamp() CSS rule.",
  ],
  tips: [
    "Root font sizes are converted to rem so user browser zoom keeps working.",
    "Test at 200% zoom to confirm accessible scaling.",
  ],
  goodToKnow: "Instant calculation with zero external scripts.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="responsive-font-calculator"
      title="Responsive Font Calculator"
      description="Generate fluid CSS clamp() font-size rules that scale smoothly between mobile and desktop."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "responsive-font-calculator",
  name: "Responsive Font Calculator",
  category: "design",
  description:
    "Generate fluid CSS clamp() font-size rules that scale smoothly between mobile and desktop.",
  status: "ready",

  keywords: ["clamp", "fluid typography", "responsive font", "vw", "rem", "css"],
  guide: GUIDE,
  component: Component,
};
