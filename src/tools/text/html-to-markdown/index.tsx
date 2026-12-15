import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { htmlToMarkdown } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert to Markdown"
      inputLabel="HTML SOURCE"
      exampleInput='<h1>Benchshelf</h1><p>Runs <strong>100% locally</strong> with <a href="https://example.com">docs</a>.</p><ul><li>Fast</li><li>Private</li></ul>'
      accept={tool.accepts ?? []}
      outputExt="md"
      run={({ input }) => ({
        output: htmlToMarkdown(input),
        summary: "Converted HTML to Markdown",
      })}
    />
  );
}

export const tool: Tool = {
  id: "html-to-markdown",
  name: "HTML to Markdown",
  category: "text",
  description: "Convert HTML headings, links, lists, and emphasis cleanly into Markdown text.",
  status: "ready",
  tier: "v2",
  accepts: [".html", ".htm", ".txt"],
  keywords: ["html to markdown", "convert webpage html to md"],
  guide: {
    whatItDoes: "Translates common HTML tags (<h1>-<h6>, <strong>, <em>, <a>, <li>) into Markdown.",
    steps: ["Paste HTML code or load an .html file.", "Click Convert to Markdown."],
    tips: ["Scripts and style blocks are automatically removed for clean prose output."],
    goodToKnow: "Best for structured articles, docs, and rich text exports.",
  },
  component: ToolView,
};
