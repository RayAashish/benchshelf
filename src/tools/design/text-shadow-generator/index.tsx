import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Tune crisp or soft text-shadow declarations visually.",
  steps: [
    "Adjust X/Y offset, blur radius, and shadow opacity.",
    "Pick the shadow color.",
    "Copy or save the text-shadow CSS line.",
  ],
  tips: [
    "A 1px vertical dark shadow with low opacity subtly sharpens white text on photos.",
    "Avoid large blur behind body paragraphs to protect legibility.",
  ],
  goodToKnow: "Live CSS preview runs locally.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="text-shadow-generator"
      title="Text Shadow Generator"
      description="Preview CSS text shadows live with offset, blur, opacity, and color controls."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "text-shadow-generator",
  name: "Text Shadow Generator",
  category: "design",
  description: "Preview CSS text shadows live with offset, blur, opacity, and color controls.",
  status: "ready",

  keywords: ["text shadow", "css text shadow", "headline effect", "typography"],
  guide: GUIDE,
  component: Component,
};
