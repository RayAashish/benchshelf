import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractMarkdownToc } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Build table of contents"
      inputLabel="MARKDOWN DOCUMENT"
      exampleInput={"# Intro\n## Getting Started\n### Local Setup\n## Privacy"}
      accept={tool.accepts ?? []}
      outputExt="md"
      run={({ input }) => ({
        output: extractMarkdownToc(input),
        summary: "Generated Table of Contents",
      })}
    />
  );
}

export const tool: Tool = {
  id: "markdown-toc",
  name: "Markdown Toc",
  category: "text",
  description: "Generate a nested Markdown Table of Contents from all headings in a document.",
  status: "ready",
  tier: "v2",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown toc", "table of contents generator", "md heading links"],
  guide: {
    whatItDoes: "Extracts # through ###### headings and formats nested GitHub-style #anchor links.",
    steps: [
      "Paste Markdown document.",
      "Click Build table of contents.",
      "Paste at top of your README.",
    ],
    tips: ["Duplicate or accented symbols are slugified into lowercase anchor IDs."],
    goodToKnow: "Inspects only lines starting with #.",
  },
  component: ToolView,
};
