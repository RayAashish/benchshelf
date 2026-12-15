import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Instagram Post Image offline.",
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
      toolId="instagram-post-image"
      title="Instagram Post Image"
      description="Resize photos cleanly to Instagram square (1080×1080), portrait (4:5), or landscape sizes."
    />
  );
}

export const tool: Tool = {
  id: "instagram-post-image",
  name: "Instagram Post Image",
  category: "social",
  description:
    "Resize photos cleanly to Instagram square (1080×1080), portrait (4:5), or landscape sizes.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["instagram post", "1080x1080", "1080x1350", "resize photo"],
  guide: GUIDE,
  component: Component,
};
