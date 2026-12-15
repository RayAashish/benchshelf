import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Youtube Thumbnail Image offline.",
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
      toolId="youtube-thumbnail-image"
      title="Youtube Thumbnail Image"
      description="Resize and format crisp 1280×720 HD YouTube video thumbnails offline."
    />
  );
}

export const tool: Tool = {
  id: "youtube-thumbnail-image",
  name: "Youtube Thumbnail Image",
  category: "social",
  description: "Resize and format crisp 1280×720 HD YouTube video thumbnails offline.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["youtube thumbnail", "1280x720", "hd thumbnail"],
  guide: GUIDE,
  component: Component,
};
