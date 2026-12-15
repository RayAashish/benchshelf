import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Make italic"
      inputLabel="YOUR TEXT"
      exampleInput="Local privacy first"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "italic"),
        summary: "Italic Unicode text ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "italic-text-generator",
  name: "Italic Text Generator",
  category: "text",
  description: "Convert plain words into slanted italic Unicode characters offline.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["italic text", "slanted unicode", "unicode italics"],
  guide: {
    whatItDoes: "Maps standard Latin letters into Mathematical Italic Unicode characters.",
    steps: ["Enter text.", "Click Make italic.", "Copy the styled text."],
    tips: ["Use Plain Text Converter anytime to strip Unicode font styles back to ASCII."],
    goodToKnow: "Works strictly offline via Unicode code point mapping.",
  },
  component: ToolView,
};
