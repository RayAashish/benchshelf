import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with thread splitter.",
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
      toolId="thread-splitter"
      title="Thread Splitter"
      description="Split long drafts into numbered posts (1/N) cleanly along word boundaries."
    />
  );
}

export const tool: Tool = {
  id: "thread-splitter",
  name: "Thread Splitter",
  category: "social",
  description: "Split long drafts into numbered posts (1/N) cleanly along word boundaries.",
  status: "ready",
  keywords: ["thread splitter", "tweet splitter", "x thread", "bluesky"],
  guide: GUIDE,
  component: Component,
};
