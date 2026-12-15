import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Linkedin Banner Image offline.",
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
      toolId="linkedin-banner-image"
      title="Linkedin Banner Image"
      description="Resize cover banners cleanly to LinkedIn 1584×396 profile or company sizes."
    />
  );
}

export const tool: Tool = {
  id: "linkedin-banner-image",
  name: "Linkedin Banner Image",
  category: "social",
  description: "Resize cover banners cleanly to LinkedIn 1584×396 profile or company sizes.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["linkedin banner", "cover photo", "1584x396"],
  guide: GUIDE,
  component: Component,
};
