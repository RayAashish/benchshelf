import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { transformLines } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Add line numbers"
      inputLabel="LINES"
      exampleInput={"Buy groceries\nSend report\nWalk dog"}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: transformLines(input, "number"),
        summary: "Added line numbers",
      })}
    />
  );
}

export const tool: Tool = {
  id: "line-numbers",
  name: "Line Numbers",
  category: "text",
  description: "Add sequential 1, 2, 3 numbering in front of every line in your text.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["add line numbers", "number list lines", "prefix line numbers"],
  guide: {
    whatItDoes: "Prepends '1. ', '2. ', etc. to every line in the input.",
    steps: ["Paste lines or code.", "Click Add line numbers."],
    tips: ["Combine with Sort Lines first to create numbered alphabetical indexes."],
    goodToKnow: "Preserves blank lines with their line numbers too.",
  },
  component: ToolView,
};
