import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { styleUnicodeText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert to small caps"
      inputLabel="YOUR TEXT"
      exampleInput="Privacy By Design"
      monospace={false}
      run={({ input }) => ({
        output: styleUnicodeText(input, "small-caps"),
        summary: "Small caps text ready",
      })}
    />
  );
}

export const tool: Tool = {
  id: "small-caps-text",
  name: "Small Caps Text",
  category: "text",
  description: "Convert lowercase letters into crisp Unicode small-capital letters.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["small caps", "mini uppercase text", "unicode small caps"],
  guide: {
    whatItDoes: "Maps lowercase ASCII letters a-z into Unicode Latin small capitals.",
    steps: ["Enter text.", "Click Convert to small caps."],
    tips: ["Uppercase letters stay full-height for proper title accents."],
    goodToKnow: "Copy and paste works across notes and chat apps.",
  },
  component: ToolView,
};
