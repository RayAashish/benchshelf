import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { minifyCssText } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Minify CSS"
      inputLabel="CSS SOURCE"
      exampleInput={".btn {\n  /* primary */\n  color: #fff;\n  padding: 12px;\n}"}
      accept={tool.accepts ?? []}
      outputExt="css"
      run={({ input }) => {
        const min = minifyCssText(input);
        return { output: min, summary: `Minified ${input.length} -> ${min.length} chars` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "css-minifier",
  name: "CSS Minifier",
  category: "developer",
  description: "Strip comments and redundant whitespace from CSS to shrink stylesheet size.",
  status: "ready",
  tier: "v2",
  accepts: [".css", ".txt"],
  keywords: ["minify css", "compress stylesheet", "compact css"],
  guide: {
    whatItDoes: "Removes /* ... */ comments, line breaks, and unnecessary spaces inside CSS rules.",
    steps: ["Paste CSS code.", "Click Minify CSS."],
    tips: ["Check exact byte savings in the summary bar."],
    goodToKnow: "Zero selector alteration.",
  },
  component: ToolView,
};
