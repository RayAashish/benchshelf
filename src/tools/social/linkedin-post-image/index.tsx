import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Linkedin Post Image offline.",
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
      toolId="linkedin-post-image"
      title="Linkedin Post Image"
      description="Crop photos to LinkedIn 1200×627 wide or 1200×1200 square feed posts."
    />
  );
}

export const tool: Tool = {
  id: "linkedin-post-image",
  name: "Linkedin Post Image",
  category: "social",
  description: "Crop photos to LinkedIn 1200×627 wide or 1200×1200 square feed posts.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["linkedin post", "1200x627", "feed image"],
  guide: GUIDE,
  component: Component,
};
