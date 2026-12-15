import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatMarkdown } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format Markdown"
      inputLabel="MARKDOWN"
      exampleInput={"#Title Without Space\n\n\n\n##Subheading   \nSome text."}
      accept={tool.accepts ?? []}
      outputExt="md"
      run={({ input }) => ({
        output: formatMarkdown(input),
        summary: "Formatted Markdown cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "markdown-formatter",
  name: "Markdown Formatter",
  category: "text",
  description: "Fix heading spacing, trailing spaces, and extra blank lines in Markdown files.",
  status: "ready",
  tier: "v2",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["format markdown", "tidy md file", "fix markdown headings"],
  guide: {
    whatItDoes:
      "Adds spaces after # heading hashes, trims trailing spaces, and collapses excessive blank lines.",
    steps: ["Paste Markdown text.", "Click Format Markdown."],
    tips: ["Helps keep READMEs consistent without external formatters."],
    goodToKnow: "Preserves code fence indentation and link syntax.",
  },
  component: ToolView,
};
