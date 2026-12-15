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
        output: convertExtraIdentifierCase(input, "path"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "path-case",
  name: "Path Case",
  category: "developer",
  description: "Convert words or identifiers into slash/separated/file/paths.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["path case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Convert words or identifiers into slash/separated/file/paths.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to path case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
