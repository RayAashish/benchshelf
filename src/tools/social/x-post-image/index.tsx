import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for X Post Image offline.",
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
      toolId="x-post-image"
      title="X Post Image"
      description="Prepare crisp 1600×900 wide or 1200×1200 square images for X timeline posts."
    />
  );
}

export const tool: Tool = {
  id: "x-post-image",
  name: "X Post Image",
  category: "social",
  description: "Prepare crisp 1600×900 wide or 1200×1200 square images for X timeline posts.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["x post", "twitter image", "1600x900"],
  guide: GUIDE,
  component: Component,
};
