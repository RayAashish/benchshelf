import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate a balanced multi-swatch palette or shade scale from any hex color.",
  steps: [
    "Choose your primary brand hex color.",
    "Switch between Tailwind Scale, Analogous, or Triadic harmony.",
    "Click any swatch to copy or export CSS custom properties.",
  ],
  tips: [
    "Use the 50–100 tints for calm background highlights.",
    "Use the 700–900 shades for readable text.",
  ],
  goodToKnow: "HSL math runs 100% offline.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="palette-generator"
      title="Palette Generator"
      description="Build harmonious color palettes and Tailwind 50–900 shade ramps from one base color."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "palette-generator",
  name: "Palette Generator",
  category: "design",
  description:
    "Build harmonious color palettes and Tailwind 50–900 shade ramps from one base color.",
  status: "ready",

  keywords: ["palette", "color scheme", "shades", "analogous", "triadic", "tailwind colors"],
  guide: GUIDE,
  component: Component,
};
