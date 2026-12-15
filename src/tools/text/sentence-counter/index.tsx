import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Count sentences"
      inputLabel="YOUR PROSE"
      exampleInput="Keep it simple. Write short sentences! Does every sentence stay private? Yes."
      accept={tool.accepts ?? []}
      monospace={false}
      run={({ input }) => {
        if (!input.trim()) throw new Error("Please enter some text first.");
        const s = analyzeText(input);
        const avg = s.sentences > 0 ? (s.words / s.sentences).toFixed(1) : "0";
        return {
          output: `Sentences: ${s.sentences}\nWords: ${s.words}\nAverage words/sentence: ${avg}`,
          summary: `${s.sentences} sentences (${avg} words avg)`,
          stats: [
            { label: "Sentences", value: s.sentences },
            { label: "Words", value: s.words },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "sentence-counter",
  name: "Sentence Counter",
  category: "text",
  description: "Count sentences and average words per sentence for clear, concise writing.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["sentence count", "check readability", "count sentences"],
  guide: {
    whatItDoes: "Splits prose on sentence punctuation and reports sentence and word counts.",
    steps: ["Paste your draft.", "Click Count sentences."],
    tips: ["Keeping average words per sentence near 14-18 helps readability."],
    goodToKnow: "Runs completely locally with zero writing-assistant uploads.",
  },
  component: ToolView,
};
