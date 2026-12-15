import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatXmlOrHtml } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format HTML"
      inputLabel="HTML MARKUP"
      exampleInput="<div><h1>Benchshelf</h1><p>Offline tools</p></div>"
      accept={tool.accepts ?? []}
      outputExt="html"
      run={({ input }) => ({
        output: formatXmlOrHtml(input, true),
        summary: "Formatted HTML markup",
      })}
    />
  );
}

export const tool: Tool = {
  id: "html-formatter",
  name: "HTML Formatter",
  category: "developer",
  description: "Indent messy or minified HTML markup cleanly into readable nested lines.",
  status: "ready",
  tier: "v2",
  accepts: [".html", ".htm", ".txt"],
  keywords: ["format html", "pretty html", "indent html"],
  guide: {
    whatItDoes:
      "Splits collapsed HTML tags onto clean indented lines while respecting void tags like <br> and <img>.",
    steps: ["Paste HTML source.", "Click Format HTML."],
    tips: ["Makes minified templates easy to read."],
    goodToKnow: "Processes text locally with zero network requests.",
  },
  component: ToolView,
};
