import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { markdownToCleanHtml } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Render preview"
      inputLabel="MARKDOWN EDITOR"
      exampleInput={"# Local Notes\n\n- Fast\n- Private\n- Offline"}
      accept={tool.accepts ?? []}
      outputExt="md"
      run={({ input }) => {
        const res = markdownToCleanHtml(input);
        return { output: input, previewHtml: res.html, summary: "Preview updated" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "markdown-editor",
  name: "Markdown Editor",
  category: "text",
  description: "Write or edit Markdown side-by-side with sanitized live preview and export.",
  status: "ready",
  tier: "v2",
  accepts: [".md", ".markdown", ".txt"],
  keywords: ["markdown editor", "write md offline", "markdown live editor"],
  guide: {
    whatItDoes:
      "Formats Markdown text and renders sanitized live HTML output ready to copy or save.",
    steps: [
      "Write or load a .md document.",
      "Click Render & save view.",
      "Copy HTML or save output.",
    ],
    tips: ["Pairs cleanly with Markdown Table of Contents."],
    goodToKnow: "All rendering uses local bundled marked + DOMPurify.",
  },
  component: ToolView,
};
