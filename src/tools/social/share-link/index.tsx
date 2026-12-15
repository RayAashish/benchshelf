import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with share link generator.",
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
      toolId="share-link"
      title="Share Link Generator"
      description="Build offline share URLs and HTML links for email, LinkedIn, X, and Reddit."
    />
  );
}

export const tool: Tool = {
  id: "share-link",
  name: "Share Link Generator",
  category: "social",
  description: "Build offline share URLs and HTML links for email, LinkedIn, X, and Reddit.",
  status: "ready",
  keywords: ["share link", "mailto", "intent url", "social link"],
  guide: GUIDE,
  component: Component,
};
