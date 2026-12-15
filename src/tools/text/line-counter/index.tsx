import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Count lines"
      inputLabel="YOUR TEXT"
      exampleInput={"Line 1\n\nLine 3\nLine 4"}
      accept={tool.accepts ?? []}
      run={({ input }) => {
        if (!input) throw new Error("Please enter text first.");
        const lines = input.split(/\r?\n/);
        const nonEmpty = lines.filter((l) => l.trim().length > 0).length;
        const s = analyzeText(input);
        return {
          output: `Total lines: ${lines.length}\nNon-empty lines: ${nonEmpty}\nBlank lines: ${lines.length - nonEmpty}`,
          summary: `${lines.length} total lines (${nonEmpty} non-empty)`,
          stats: [
            { label: "Total lines", value: s.lines },
            { label: "Non-empty", value: nonEmpty },
            { label: "Blank lines", value: lines.length - nonEmpty },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "line-counter",
  name: "Line Counter",
  category: "text",
  description: "Count total lines, non-empty lines, and blank lines in any document or code.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["line count", "count lines", "wc -l"],
  guide: {
    whatItDoes: "Counts total line breaks plus how many lines contain non-empty text.",
    steps: ["Paste text or load a file.", "Click Count lines."],
    tips: ["Use Remove Empty Lines if you want to strip blank rows afterward."],
    goodToKnow: "Handles Windows (CRLF) and macOS/Unix (LF) line endings identically.",
  },
  component: ToolView,
};
