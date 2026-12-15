import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Instagram Story Image offline.",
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
      toolId="instagram-story-image"
      title="Instagram Story Image"
      description="Fit or fill photos for 1080×1920 Stories and Reels offline."
    />
  );
}

export const tool: Tool = {
  id: "instagram-story-image",
  name: "Instagram Story Image",
  category: "social",
  description: "Fit or fill photos for 1080×1920 Stories and Reels offline.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["instagram story", "reels", "1080x1920", "vertical photo"],
  guide: GUIDE,
  component: Component,
};
