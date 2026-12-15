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
      exampleInput="10 Tips for Fast Local Apps!"
      run={({ input }) => ({
        output: convertExtraIdentifierCase(input, "slug"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "slug-generator",
  name: "Slug Generator",
  category: "developer",
  description: "Turn any title or heading into a clean URL slug offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["slug generator", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Turn any title or heading into a clean URL slug offline.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to slug generator."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
