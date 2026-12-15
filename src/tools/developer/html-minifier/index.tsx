import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { minifyHtmlText } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Minify HTML"
      inputLabel="HTML SOURCE"
      exampleInput={"<div>\n  <!-- title -->\n  <h1>Benchshelf</h1>\n</div>"}
      accept={tool.accepts ?? []}
      outputExt="html"
      run={({ input }) => ({ output: minifyHtmlText(input), summary: "Minified HTML" })}
    />
  );
}

export const tool: Tool = {
  id: "html-minifier",
  name: "HTML Minifier",
  category: "developer",
  description: "Remove HTML comments and whitespace between tags to shrink HTML snippets.",
  status: "ready",
  tier: "v2",
  accepts: [".html", ".htm", ".txt"],
  keywords: ["minify html", "compress html", "strip html comments"],
  guide: {
    whatItDoes: "Deletes <!-- comments --> and collapses whitespace between adjacent HTML tags.",
    steps: ["Paste HTML source.", "Click Minify HTML."],
    tips: ["Handy when embedding compact email or widget templates."],
    goodToKnow: "Keeps tag attributes intact.",
  },
  component: ToolView,
};
