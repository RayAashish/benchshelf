import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { markdownToCleanHtml } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert to HTML"
      inputLabel="MARKDOWN"
      exampleInput={"# Heading\n\nBuilt **offline** with *Benchshelf*."}
      accept={tool.accepts ?? []}
      outputExt="html"
      outputMime="text/html"
      run={({ input }) => {
        const res = markdownToCleanHtml(input);
        return { output: res.fullHtml, previewHtml: res.html, summary: "Compiled clean HTML" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "markdown-to-html",
  name: "Markdown to HTML",
  category: "text",
  description: "Render Markdown documents into sanitized HTML markup locally.",
  status: "ready",
  tier: "v2",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown to html", "md to html", "compile markdown"],
  guide: {
    whatItDoes:
      "Converts Markdown syntax into clean, DOMPurify-sanitized HTML markup plus preview.",
    steps: ["Paste Markdown or load a .md file.", "Click Convert to HTML."],
    tips: ["Review the live visual preview right alongside raw HTML code."],
    goodToKnow: "Unsafe inline scripts are sanitized cleanly via bundled DOMPurify.",
  },
  component: ToolView,
};
