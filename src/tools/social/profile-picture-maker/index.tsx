import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Export exact pixel dimensions for Profile Picture Maker offline.",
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
      toolId="profile-picture-maker"
      title="Profile Picture Maker"
      description="Crop any headshot to a crisp circular avatar with an optional colored accent ring."
    />
  );
}

export const tool: Tool = {
  id: "profile-picture-maker",
  name: "Profile Picture Maker",
  category: "social",
  description: "Crop any headshot to a crisp circular avatar with an optional colored accent ring.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["profile picture", "avatar", "circle crop", "headshot"],
  guide: GUIDE,
  component: Component,
};
