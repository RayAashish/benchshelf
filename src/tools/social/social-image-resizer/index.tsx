import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Social Image Resizer offline.",
  steps: [
    "Drop or pick a JPG, PNG, or WebP photo.",
    "Pick the target preset and Fill or Fit framing.",
    "Click Export and save the sized file.",
  ],
  tips: [
    "Use Fill frame for edge-to-edge photos or Fit inside to avoid cropping faces/text.",
    "Original photos remain untouched.",
  ],
  goodToKnow: "All resizing and rendering happen locally on your computer.",
};

export function Component() {
  return (
    <SocialToolView
      toolId="social-image-resizer"
      title="Social Image Resizer"
      description="Export one photo into all major Instagram, LinkedIn, and YouTube sizes inside one ZIP."
    />
  );
}

export const tool: Tool = {
  id: "social-image-resizer",
  name: "Social Image Resizer",
  category: "social",
  description:
    "Export one photo into all major Instagram, LinkedIn, and YouTube sizes inside one ZIP.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["social image resizer", "multi platform resize", "zip pack"],
  guide: GUIDE,
  component: Component,
};
