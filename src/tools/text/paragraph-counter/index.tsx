import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Count paragraphs"
      inputLabel="YOUR ARTICLE"
      exampleInput={
        "First paragraph about local privacy.\n\nSecond paragraph about fast offline utilities."
      }
      accept={tool.accepts ?? []}
      monospace={false}
      run={({ input }) => {
        if (!input.trim()) throw new Error("Please enter text first.");
        const s = analyzeText(input);
        return {
          output: `Paragraphs: ${s.paragraphs}\nWords: ${s.words}\nReading time: ${s.readingTimeLabel}`,
          summary: `${s.paragraphs} paragraphs`,
          stats: [
            { label: "Paragraphs", value: s.paragraphs },
            { label: "Words", value: s.words },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "paragraph-counter",
  name: "Paragraph Counter",
  category: "text",
  description: "Count paragraphs, words, and reading time in essays, articles, or drafts.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["paragraph count", "count paragraphs", "article stats"],
  guide: {
    whatItDoes: "Detects blank-line-separated paragraphs and reports totals alongside word count.",
    steps: ["Paste multi-paragraph text.", "Click Count paragraphs."],
    tips: ["Press Return twice between paragraphs for accurate paragraph detection."],
    goodToKnow: "No text ever leaves your device.",
  },
  component: ToolView,
};
