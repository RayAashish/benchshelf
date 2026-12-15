import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Trim whitespace"
      inputLabel="YOUR LINES"
      exampleInput={"   First line   \n  Second line\t"}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: cleanTextWhitespace(input, "trim-lines"),
        summary: "Trimmed line edges",
      })}
    />
  );
}

export const tool: Tool = {
  id: "trim-whitespace",
  name: "Trim Whitespace",
  category: "text",
  description: "Strip leading and trailing spaces and tabs from every line cleanly.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["trim lines", "strip trailing spaces", "trim leading whitespace"],
  guide: {
    whatItDoes: "Removes leading and trailing spaces/tabs from every individual line.",
    steps: ["Paste indented or padded text.", "Click Trim whitespace."],
    tips: ["Empty lines become blank lines cleanly."],
    goodToKnow: "Leaves internal spaces inside sentences untouched.",
  },
  component: ToolView,
};
