import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText, type TextStyleMode } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Style text"
      inputLabel="PLAIN TEXT"
      exampleInput="Benchshelf Local Tools"
      monospace={false}
      defaultPreset="bold"
      presets={[
        { value: "bold", label: "Bold" },
        { value: "cursive", label: "Cursive" },
        { value: "bubble", label: "Bubble" },
        { value: "small-caps", label: "Small Caps" },
      ]}
      run={({ input, preset }) => ({
        output: styleUnicodeText(input, preset as TextStyleMode),
        summary: `Styled with ${preset}`,
      })}
    />
  );
}

export const tool: Tool = {
  id: "fancy-text-generator",
  name: "Fancy Text Generator",
  category: "text",
  description: "Transform plain phrases into bold, italic, cursive, bubble, or small-caps styles.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["fancy text", "unicode fonts", "style text generator"],
  guide: {
    whatItDoes: "Converts plain text across multiple Unicode typographic styles in one screen.",
    steps: [
      "Type your text.",
      "Choose Bold, Italic, Cursive, Bubble, or Small caps.",
      "Click Style text.",
    ],
    tips: ["Preview readability before pasting long sentences."],
    goodToKnow: "Every style works offline using built-in Unicode code points.",
  },
  component: ToolView,
};
