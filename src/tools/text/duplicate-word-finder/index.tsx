import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { findDuplicateWords } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Find duplicate words"
      inputLabel="YOUR WRITING"
      exampleInput="Simple tools make simple tasks surprisingly simple and fast."
      accept={tool.accepts ?? []}
      monospace={false}
      run={({ input }) => ({
        output: findDuplicateWords(input),
        summary: "Repeated word check complete",
      })}
    />
  );
}

export const tool: Tool = {
  id: "duplicate-word-finder",
  name: "Duplicate Word Finder",
  category: "text",
  description: "Spot repeated words in essays or notes along with exact occurrence counts.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["duplicate words", "word frequency", "overused words checker"],
  guide: {
    whatItDoes:
      "Counts case-insensitive word occurrences and lists every word used more than once.",
    steps: ["Paste your draft.", "Click Find duplicate words."],
    tips: ["Sorted from most frequent down so echoes stand out right away."],
    goodToKnow: "Punctuation is stripped when matching identical words.",
  },
  component: ToolView,
};
