import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for X Header Image offline.",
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
      toolId="x-header-image"
      title="X Header Image"
      description="Resize cover banners to 1500×500 for X / Twitter profile headers."
    />
  );
}

export const tool: Tool = {
  id: "x-header-image",
  name: "X Header Image",
  category: "social",
  description: "Resize cover banners to 1500×500 for X / Twitter profile headers.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["x header", "twitter banner", "1500x500"],
  guide: GUIDE,
  component: Component,
};
