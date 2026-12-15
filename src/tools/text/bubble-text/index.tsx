import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Make bubble text"
      inputLabel="YOUR TEXT"
      exampleInput="Step 1 Ready"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "bubble"),
        summary: "Bubble text ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "bubble-text",
  name: "Bubble Text",
  category: "text",
  description: "Wrap letters and digits in clean circled bubble Unicode characters.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["bubble letters", "circled unicode text", "round text generator"],
  guide: {
    whatItDoes: "Converts letters and digits 1-9 into enclosed circled Unicode characters.",
    steps: ["Type short words or numbers.", "Click Make bubble text."],
    tips: ["Works best for short headings and badges."],
    goodToKnow: "Unsupported punctuation stays plain.",
  },
  component: ToolView,
};
