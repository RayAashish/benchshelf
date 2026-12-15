import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with social text counter.",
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
      toolId="social-count"
      title="Social Text Counter"
      description="Count characters, words, and hashtags against X, Bluesky, Instagram, YouTube, and LinkedIn limits."
    />
  );
}

export const tool: Tool = {
  id: "social-count",
  name: "Social Text Counter",
  category: "social",
  description:
    "Count characters, words, and hashtags against X, Bluesky, Instagram, YouTube, and LinkedIn limits.",
  status: "ready",
  keywords: ["character count", "social count", "limits", "twitter", "linkedin"],
  guide: GUIDE,
  component: Component,
};
