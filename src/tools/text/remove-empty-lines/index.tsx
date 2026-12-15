import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Remove empty lines"
      inputLabel="LINES"
      exampleInput={"Alpha\n\n   \nBeta\n\nGamma"}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: cleanTextWhitespace(input, "remove-empty-lines"),
        summary: "Removed empty lines",
      })}
    />
  );
}

export const tool: Tool = {
  id: "remove-empty-lines",
  name: "Remove Empty Lines",
  category: "text",
  description: "Delete blank and whitespace-only lines from text lists cleanly.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["remove blank lines", "delete empty rows", "strip empty lines"],
  guide: {
    whatItDoes: "Removes all empty lines or lines containing only spaces and tabs.",
    steps: ["Paste multi-line text.", "Click Remove empty lines."],
    tips: ["Pair with Remove Duplicate Lines to build tidy lists."],
    goodToKnow: "Preserves original text spacing on non-empty lines.",
  },
  component: ToolView,
};
