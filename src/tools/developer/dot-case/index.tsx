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
      exampleInput="appUserSettings"
      run={({ input }) => ({
        output: convertExtraIdentifierCase(input, "dot"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "dot-case",
  name: "Dot Case",
  category: "developer",
  description: "Convert identifiers into dot.separated.keys for config files.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["dot case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert identifiers into dot.separated.keys for config files.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to dot case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
