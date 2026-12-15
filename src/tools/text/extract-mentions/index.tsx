import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract mentions"
      inputLabel="TEXT"
      exampleInput="Thanks @maya and @liam.chen for testing!"
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = extractTextPattern(input, "mentions");
        return { output: res.output, summary: `Found ${res.matches.length} mention(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "extract-mentions",
  name: "Extract Mentions",
  category: "text",
  description: "Collect unique @usernames and handles mentioned anywhere inside pasted text.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["extract mentions", "grab usernames", "at mentions finder"],
  guide: {
    whatItDoes: "Extracts unique @handle references cleanly one per line.",
    steps: ["Paste notes or threads.", "Click Extract mentions."],
    tips: ["Useful for summarizing contributors from release notes."],
    goodToKnow: "Does not inspect emails before @ when separated properly.",
  },
  component: ToolView,
};
