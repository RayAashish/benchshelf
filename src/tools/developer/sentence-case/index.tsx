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
      exampleInput="HELLO WORLD. SECOND SENTENCE!"
      run={({ input }) => ({
        output: convertCase(input, "sentence"),
        summary: "Converted case cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "sentence-case",
  name: "Sentence Case",
  category: "developer",
  description: "Capitalize the first letter of each sentence cleanly.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["sentence case", "case converter", "identifier format"],
  guide: {
    whatItDoes: "Capitalize the first letter of each sentence cleanly.",
    steps: ["Paste words, variables, or multiple lines.", "Click Convert to sentence case."],
    tips: ["Click Try an example to test formatting instantly."],
    goodToKnow: "Runs directly in memory with zero network access.",
  },
  component: ToolView,
};
