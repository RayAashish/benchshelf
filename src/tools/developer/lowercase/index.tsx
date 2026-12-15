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
        output: convertCase(input, "lower"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "lowercase",
  name: "Lowercase",
  category: "developer",
  description: "Convert every letter in text or identifiers to lowercase.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["lowercase", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert every letter in text or identifiers to lowercase.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to lowercase."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
