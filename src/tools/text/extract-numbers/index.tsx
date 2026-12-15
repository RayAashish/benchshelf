import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract numbers"
      inputLabel="TEXT"
      exampleInput="Total items: 42, tax -3.50, final 38.50."
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = extractTextPattern(input, "numbers");
        return { output: res.output, summary: `Extracted ${res.matches.length} number(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "extract-numbers",
  name: "Extract Numbers",
  category: "text",
  description: "Pull integers and decimal numbers out of paragraphs, receipts, or invoices.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["extract numbers", "pull digits from text", "grab prices numbers"],
  guide: {
    whatItDoes: "Finds every positive, negative, and decimal number in text one per line.",
    steps: ["Paste text with numbers.", "Click Extract numbers."],
    tips: ["Copy the extracted column directly into Statistics Calculator."],
    goodToKnow: "Extracts numeric values in reading order.",
  },
  component: ToolView,
};
