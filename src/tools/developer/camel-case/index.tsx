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
      exampleInput="hello world example"
      run={({ input }) => ({
        output: convertCase(input, "camel"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "camel-case",
  name: "Camel Case",
  category: "developer",
  description: "Convert any phrase or identifier into camelCase locally.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["camel case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert any phrase or identifier into camelCase locally.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to camel case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
