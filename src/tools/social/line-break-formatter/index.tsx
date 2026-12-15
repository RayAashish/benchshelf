import type { Tool } from "../../../core/types";
import { SocialToolView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Prepare clean social posts locally with line break formatter.",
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
      toolId="line-break-formatter"
      title="Line Break Formatter"
      description="Keep clean blank paragraph spacing intact when pasting captions into social apps."
    />
  );
}

export const tool: Tool = {
  id: "line-break-formatter",
  name: "Line Break Formatter",
  category: "social",
  description: "Keep clean blank paragraph spacing intact when pasting captions into social apps.",
  status: "ready",
  keywords: ["line breaks", "paragraph spacer", "instagram spacing"],
  guide: GUIDE,
  component: Component,
};
