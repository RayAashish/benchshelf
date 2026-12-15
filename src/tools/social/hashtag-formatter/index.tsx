import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with hashtag formatter.",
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
      toolId="hashtag-formatter"
      title="Hashtag Formatter"
      description="Convert topic lists into clean #CamelCase or #lowercase hashtag blocks offline."
    />
  );
}

export const tool: Tool = {
  id: "hashtag-formatter",
  name: "Hashtag Formatter",
  category: "social",
  description: "Convert topic lists into clean #CamelCase or #lowercase hashtag blocks offline.",
  status: "ready",
  keywords: ["hashtag formatter", "hashtags", "tags", "social"],
  guide: GUIDE,
  component: Component,
};
