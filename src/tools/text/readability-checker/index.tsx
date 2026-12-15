import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Measure how clear and accessible your writing is before sending emails or docs.",
  steps: [
    "Paste paragraphs or an announcement draft.",
    "Click Run locally.",
    "Aim for Grade 6–8 and short sentences for everyday instructions.",
  ],
  tips: [
    "Splitting long 25+ word sentences immediately boosts Flesch Reading Ease.",
    "Complex 3+ syllable counts show where simpler words could help.",
  ],
  goodToKnow: "Text analysis runs locally with zero grammar APIs.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="readability-checker"
      title="Readability Checker"
      description="Measure Flesch Reading Ease, Flesch-Kincaid grade level, sentence length, and long words locally."
    />
  );
}

export const tool: Tool = {
  id: "readability-checker",
  name: "Readability Checker",
  category: "text",
  description:
    "Measure Flesch Reading Ease, Flesch-Kincaid grade level, sentence length, and long words locally.",
  status: "ready",
  accepts: [".txt", ".md"],
  keywords: ["readability", "flesch kincaid", "grade level", "plain english", "clarity"],
  guide: GUIDE,
  component: Component,
};
