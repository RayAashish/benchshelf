import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate modern frosted-glass panels with adjustable blur and border tint.",
  steps: [
    "Adjust background blur and tint opacity.",
    "Fine-tune the top-edge translucent highlight border.",
    "Copy the multi-line CSS block.",
  ],
  tips: [
    "Place frosted panels over colorful gradients or photos so blur stays visible.",
    "Include -webkit-backdrop-filter for Safari compatibility.",
  ],
  goodToKnow: "Pure CSS output computed locally.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="glassmorphism-generator"
      title="Glassmorphism Generator"
      description="Create frosted-glass CSS cards using backdrop-filter blur and translucent borders."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "glassmorphism-generator",
  name: "Glassmorphism Generator",
  category: "design",
  description: "Create frosted-glass CSS cards using backdrop-filter blur and translucent borders.",
  status: "ready",

  keywords: ["glassmorphism", "frosted glass", "backdrop-filter", "blur", "css"],
  guide: GUIDE,
  component: Component,
};
