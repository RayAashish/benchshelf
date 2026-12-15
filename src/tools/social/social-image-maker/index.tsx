import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Social Image Maker offline.",
  steps: [
    "Enter your headline and subtitle.",
    "Pick an accent color and card shape.",
    "Click Create graphic PNG and save.",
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
      toolId="social-image-maker"
      title="Social Image Maker"
      description="Create clean gradient announcement or quote graphics for posts in seconds."
    />
  );
}

export const tool: Tool = {
  id: "social-image-maker",
  name: "Social Image Maker",
  category: "social",
  description: "Create clean gradient announcement or quote graphics for posts in seconds.",
  status: "ready",

  keywords: ["social image maker", "quote card", "graphic maker", "banner"],
  guide: GUIDE,
  component: Component,
};
