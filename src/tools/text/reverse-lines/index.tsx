import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { transformLines } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Reverse lines"
      inputLabel="LINES"
      exampleInput={"First\nSecond\nThird"}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: transformLines(input, "reverse"),
        summary: "Reversed line order",
      })}
    />
  );
}

export const tool: Tool = {
  id: "reverse-lines",
  name: "Reverse Lines",
  category: "text",
  description: "Flip the vertical order of lines so the bottom line appears first.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["reverse lines", "flip list upside down", "invert line order"],
  guide: {
    whatItDoes: "Reverses line order from last to first without altering text inside each line.",
    steps: ["Paste multiple lines.", "Click Reverse lines."],
    tips: ["Handy for reading newest-first logs in chronological order."],
    goodToKnow: "Blank lines keep their mirrored positions cleanly.",
  },
  component: ToolView,
};
