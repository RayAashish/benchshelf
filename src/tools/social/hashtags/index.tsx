import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with hashtag organizer.",
  steps: [
    "Paste your draft text or link info (or click Try an example).",
    "Pick platform formatting options if shown.",
    "Copy or save the ready text output.",
  ],
  tips: [
    "Everything stays offline until you choose where to paste it.",
    "Draft counters update instantly as you type.",
  ],
  goodToKnow: "No social accounts, logins, or network requests are ever made.",
};

export function Component() {
  return (
    <SocialToolView
      toolId="hashtags"
      title="Hashtag Organizer"
      description="Deduplicate and group hashtag lists into short, medium, and descriptive sets."
    />
  );
}

export const tool: Tool = {
  id: "hashtags",
  name: "Hashtag Organizer",
  category: "social",
  description: "Deduplicate and group hashtag lists into short, medium, and descriptive sets.",
  status: "ready",
  keywords: ["hashtags", "hashtag organizer", "tag sets", "social"],
  guide: GUIDE,
  component: Component,
};
