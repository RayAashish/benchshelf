import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertExtraIdentifierCase } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert case"
      inputLabel="TEXT OR IDENTIFIER"
      exampleInput="maxRetryCount"
      run={({ input }) => ({
        output: convertExtraIdentifierCase(input, "constant"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "constant-case",
  name: "Constant Case",
  category: "developer",
  description: "Convert variables into SCREAMING_SNAKE_CASE environment constants.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["constant case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert variables into SCREAMING_SNAKE_CASE environment constants.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to constant case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
