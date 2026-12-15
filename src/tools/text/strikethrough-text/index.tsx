import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Strike through text"
      inputLabel="YOUR TEXT"
      exampleInput="Old price $40"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "strikethrough"),
        summary: "Strikethrough text ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "strikethrough-text",
  name: "Strikethrough Text",
  category: "text",
  description: "Add a clean cross-out line through any plain text with combining Unicode strokes.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["strikethrough text", "cross out words", "slash through text"],
  guide: {
    whatItDoes: "Inserts the Unicode combining long stroke overlay (U+0336) after each character.",
    steps: ["Type or paste words.", "Click Strike through text."],
    tips: ["Useful for showing edits inside plain-text apps that lack Markdown."],
    goodToKnow: "Combining characters keep line breaks intact.",
  },
  component: ToolView,
};
