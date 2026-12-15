import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatXmlOrHtml } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format XML"
      inputLabel="XML INPUT"
      exampleInput="<root><item id='1'><name>Local</name></item></root>"
      accept={tool.accepts ?? []}
      outputExt="xml"
      run={({ input }) => ({
        output: formatXmlOrHtml(input, false),
        summary: "Formatted XML document",
      })}
    />
  );
}

export const tool: Tool = {
  id: "xml-formatter",
  name: "XML Formatter",
  category: "developer",
  description: "Pretty-print compact XML files with clean hierarchical indentation.",
  status: "ready",
  tier: "v2",
  accepts: [".xml", ".svg", ".plist", ".txt"],
  keywords: ["format xml", "pretty xml", "indent plist"],
  guide: {
    whatItDoes: "Indents nested XML, SVG, or macOS Info.plist tags cleanly.",
    steps: ["Paste XML text.", "Click Format XML."],
    tips: ["Supports self-closing tags and XML declarations cleanly."],
    goodToKnow: "Zero external DTD or entity fetches.",
  },
  component: ToolView,
};
