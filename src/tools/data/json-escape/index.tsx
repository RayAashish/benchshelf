import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Escape JSON string"
      inputLabel="TEXT OR JSON"
      exampleInput={'{"hello":"world","note":"Line 1\nLine 2"}'}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        if (!input) throw new Error("Please enter text or JSON first.");
        return { output: JSON.stringify(input), summary: "Escaped string literal ready" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-escape",
  name: "JSON Escape",
  category: "data",
  description: "Escape JSON quotes and line breaks into a string literal safe to embed in code.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["escape json", "json stringify string", "quote json text"],
  guide: {
    whatItDoes: "Escapes quotes, backslashes, and newlines into a valid JSON string literal.",
    steps: ["Paste text or raw JSON.", "Click Escape string."],
    tips: ["Use JSON Unescape to convert escaped literals back to readable JSON."],
    goodToKnow: "Runs directly via native JSON string serialization.",
  },
  component: ToolView,
};
