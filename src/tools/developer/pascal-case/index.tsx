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
      exampleInput="user_profile_card"
      run={({ input }) => ({
        output: convertExtraIdentifierCase(input, "pascal"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "pascal-case",
  name: "Pascal Case",
  category: "developer",
  description: "Convert words or snake_case names into PascalCase class identifiers.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["pascal case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert words or snake_case names into PascalCase class identifiers.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to pascal case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
