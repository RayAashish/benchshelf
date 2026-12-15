import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Flip upside down"
      inputLabel="YOUR TEXT"
      exampleInput="Hello!"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "upside-down"),
        summary: "Flipped upside down",
      })}
    />
  );
}

export const tool: Tool = {
  id: "upside-down-text",
  name: "Upside Down Text",
  category: "text",
  description: "Flip words upside down and backward using mirrored Unicode characters.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["upside down text", "flip text", "invert characters"],
  guide: {
    whatItDoes:
      "Reverses character order and maps each letter to its inverted Unicode counterpart.",
    steps: ["Enter a phrase.", "Click Flip upside down."],
    tips: ["Works nicely for playful chat jokes."],
    goodToKnow: "Pure character substitution — zero network calls.",
  },
  component: ToolView,
};
