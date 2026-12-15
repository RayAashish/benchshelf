import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Make bold"
      inputLabel="YOUR TEXT"
      exampleInput="Hello from Benchshelf 100%"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "bold"),
        summary: "Bold Unicode text ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "bold-text-generator",
  name: "Bold Text Generator",
  category: "text",
  description: "Convert plain letters into bold Unicode characters you can paste anywhere.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["bold text", "unicode bold font", "social media bold"],
  guide: {
    whatItDoes: "Maps A-Z, a-z, and 0-9 into Mathematical Bold Unicode glyphs.",
    steps: ["Type or paste plain text.", "Click Make bold and copy the result."],
    tips: ["Most social bios and plain-text notes keep Unicode bold styling intact."],
    goodToKnow:
      "Screen readers sometimes spell mathematical Unicode symbols; keep headings plain for accessibility.",
  },
  component: ToolView,
};
