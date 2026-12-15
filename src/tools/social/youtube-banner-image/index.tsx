import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Youtube Banner Image offline.",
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
      toolId="youtube-banner-image"
      title="Youtube Banner Image"
      description="Resize channel art to 2560×1440 with safe-center guidance for desktop and mobile."
    />
  );
}

export const tool: Tool = {
  id: "youtube-banner-image",
  name: "Youtube Banner Image",
  category: "social",
  description: "Resize channel art to 2560×1440 with safe-center guidance for desktop and mobile.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["youtube banner", "channel art", "2560x1440"],
  guide: GUIDE,
  component: Component,
};
