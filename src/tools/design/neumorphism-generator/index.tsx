import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Compute paired highlight and shadow colors derived from your surface background.",
  steps: [
    "Choose a neutral surface tint.",
    "Adjust shadow distance and toggle raised or inset style.",
    "Copy the CSS box-shadow declaration.",
  ],
  tips: [
    "Soft UI works best on low-contrast matte greys and warm off-whites.",
    "Add an explicit focus outline so keyboard navigation stays clear.",
  ],
  goodToKnow: "Computed client-side in real time.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="neumorphism-generator"
      title="Neumorphism Generator"
      description="Calculate matching light and dark soft-UI shadow pairs for any surface color."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "neumorphism-generator",
  name: "Neumorphism Generator",
  category: "design",
  description: "Calculate matching light and dark soft-UI shadow pairs for any surface color.",
  status: "ready",

  keywords: ["neumorphism", "soft ui", "emboss", "css shadow", "inset"],
  guide: GUIDE,
  component: Component,
};
