import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with caption formatter.",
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
      toolId="caption-formatter"
      title="Caption Formatter"
      description="Clean trailing spaces and preserve clean paragraph breaks in social captions."
    />
  );
}

export const tool: Tool = {
  id: "caption-formatter",
  name: "Caption Formatter",
  category: "social",
  description: "Clean trailing spaces and preserve clean paragraph breaks in social captions.",
  status: "ready",
  keywords: ["caption", "instagram caption", "line breaks", "post formatter"],
  guide: GUIDE,
  component: Component,
};
