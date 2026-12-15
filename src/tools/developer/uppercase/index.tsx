import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertCase } from "../../../core/engines/caseConvert";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert case"
      inputLabel="TEXT OR IDENTIFIER"
      exampleInput="Hello World"
      run={({ input }) => ({
        output: convertCase(input, "upper"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "uppercase",
  name: "Uppercase",
  category: "developer",
  description: "Convert every letter in text or identifiers to UPPERCASE.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["uppercase", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert every letter in text or identifiers to UPPERCASE.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to uppercase."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
