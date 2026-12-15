import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate cursive text"
      inputLabel="YOUR TEXT"
      exampleInput="Handcrafted Notes"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "cursive"),
        summary: "Cursive text ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "cursive-text-generator",
  name: "Cursive Text Generator",
  category: "text",
  description: "Turn ordinary text into flowing cursive script Unicode letters.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["cursive text", "script font generator", "handwriting unicode"],
  guide: {
    whatItDoes: "Converts ASCII letters to Unicode Mathematical Bold Script characters.",
    steps: ["Enter your phrase.", "Click Generate cursive text."],
    tips: ["Great for short titles and stylized captions."],
    goodToKnow: "Numbers and punctuation remain untouched cleanly.",
  },
  component: ToolView,
};
