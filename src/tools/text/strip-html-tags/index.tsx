import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { stripHtmlTags } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Strip HTML tags"
      inputLabel="HTML INPUT"
      exampleInput="<p>Hello <b>world</b> &amp; welcome!</p>"
      accept={tool.accepts ?? []}
      run={({ input }) => ({ output: stripHtmlTags(input), summary: "Stripped HTML markup" })}
    />
  );
}

export const tool: Tool = {
  id: "strip-html-tags",
  name: "Strip HTML Tags",
  category: "text",
  description: "Remove all HTML markup and scripts to recover clean readable plain text.",
  status: "ready",
  tier: "v2",
  accepts: [".html", ".htm", ".txt"],
  keywords: ["strip html", "html to plain text", "remove tags"],
  guide: {
    whatItDoes: "Strips HTML elements, <style>/<script> tags, and common HTML entities cleanly.",
    steps: ["Paste HTML markup or load a file.", "Click Strip HTML tags."],
    tips: ["Use HTML to Markdown if you want to keep headings and links."],
    goodToKnow: "Zero external fetching or browser iframe execution.",
  },
  component: ToolView,
};
