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
      exampleInput="a guide to local tools"
      run={({ input }) => ({
        output: convertCase(input, "title"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "title-case",
  name: "Title Case",
  category: "developer",
  description: "Format headings in proper English Title Case offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["title case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Format headings in proper English Title Case offline.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to title case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
