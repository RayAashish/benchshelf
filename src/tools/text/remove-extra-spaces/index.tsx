import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Collapse extra spaces"
      inputLabel="YOUR TEXT"
      exampleInput={"Too    many    spaces   here.\nAnd   on  line   two."}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: cleanTextWhitespace(input, "collapse-spaces"),
        summary: "Collapsed extra spaces",
      })}
    />
  );
}

export const tool: Tool = {
  id: "remove-extra-spaces",
  name: "Remove Extra Spaces",
  category: "text",
  description: "Collapse multiple repeated spaces and tabs into single spaces across lines.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["collapse spaces", "remove double spaces", "fix spacing text"],
  guide: {
    whatItDoes: "Replaces runs of multiple spaces or tabs with one clean space on every line.",
    steps: ["Paste spaced-out text.", "Click Remove extra spaces."],
    tips: ["Preserves line breaks so paragraphs stay intact."],
    goodToKnow: "Also turns tabs into regular single spaces cleanly.",
  },
  component: ToolView,
};
