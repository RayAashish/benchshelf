import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Analyze text"
      inputLabel="TEXT INPUT"
      exampleInput="Local tools keep files local. Local privacy matters."
      accept={tool.accepts ?? []}
      monospace={false}
      run={({ input }) => {
        if (!input.trim()) throw new Error("Please enter text first.");
        const s = analyzeText(input);
        const tokens = input.toLowerCase().match(/[a-z0-9']+/g) ?? [];
        const freq = new Map<string, number>();
        for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
        const top = Array.from(freq.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([w, n]) => `${w} (${n})`)
          .join(", ");
        return {
          output: `Words: ${s.words}\nUnique words: ${freq.size}\nSentences: ${s.sentences}\nParagraphs: ${s.paragraphs}\nReading time: ${s.readingTimeLabel}\nTop words: ${top}`,
          summary: `${s.words} words · ${freq.size} unique`,
          stats: [
            { label: "Words", value: s.words },
            { label: "Unique", value: freq.size },
            { label: "Sentences", value: s.sentences },
            { label: "Read Time", value: s.readingTimeLabel },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "text-analyzer",
  name: "Text Analyzer",
  category: "text",
  description:
    "Analyze full text metrics including words, sentences, paragraphs, and unique words.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["text analyzer", "word frequency", "readability stats"],
  guide: {
    whatItDoes:
      "Computes complete word, sentence, character, reading time, and top keyword counts.",
    steps: ["Paste any text or load a document.", "Click Analyze text."],
    tips: ["Great for catching overused words when editing."],
    goodToKnow: "Runs 100% locally with zero data sent to external servers.",
  },
  component: ToolView,
};
