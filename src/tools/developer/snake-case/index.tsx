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
      exampleInput="helloWorldExample"
      run={({ input }) => ({
        output: convertCase(input, "snake"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "snake-case",
  name: "Snake Case",
  category: "developer",
  description: "Convert words or camelCase identifiers into lowercase snake_case.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["snake case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert words or camelCase identifiers into lowercase snake_case.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to snake case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
