import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatCssText } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format CSS"
      inputLabel="CSS SOURCE"
      exampleInput=".card{background:#fff;border:1px solid #e4e2dc;border-radius:16px}"
      accept={tool.accepts ?? []}
      outputExt="css"
      run={({ input }) => ({ output: formatCssText(input), summary: "Formatted CSS stylesheet" })}
    />
  );
}

export const tool: Tool = {
  id: "css-formatter",
  name: "CSS Formatter",
  category: "developer",
  description: "Beautify minified CSS rules into clean readable indented stylesheets.",
  status: "ready",
  tier: "v2",
  accepts: [".css", ".txt"],
  keywords: ["format css", "pretty css", "unminify css"],
  guide: {
    whatItDoes: "Indents CSS selectors, braces, and declarations neatly across lines.",
    steps: ["Paste messy or minified CSS.", "Click Format CSS."],
    tips: ["Strips comments cleanly when reformatting."],
    goodToKnow: "Pure offline CSS formatting.",
  },
  component: ToolView,
};
