import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Outline concise behavioral interview examples using the STAR method.",
  steps: [
    "Enter a story headline and key notes.",
    "Click Run locally.",
    "Copy or export your private practice notes.",
  ],
  tips: [
    "Keep Result outcomes specific and measurable where possible.",
    "Prepare 4–5 adaptable stories covering teamwork, trade-offs, and ownership.",
  ],
  goodToKnow: "Nothing leaves your computer.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="interview-prep-cards"
      title="Interview STAR Builder"
      description="Structure behavioral interview Situation, Task, Action, and Result stories privately offline."
    />
  );
}

export const tool: Tool = {
  id: "interview-prep-cards",
  name: "Interview STAR Builder",
  category: "career",
  description:
    "Structure behavioral interview Situation, Task, Action, and Result stories privately offline.",
  status: "ready",

  keywords: ["interview prep", "star method", "behavioral interview", "career"],
  guide: GUIDE,
  component: Component,
};
