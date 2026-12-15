import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertSmartQuotes } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert quotes"
      inputLabel="TEXT"
      exampleInput={'He said, "Hello -- how are you?" It stays local!'}
      accept={tool.accepts ?? []}
      monospace={false}
      defaultPreset="to-curly"
      presets={[
        { value: "to-curly", label: "Curly (“ ” —)" },
        { value: "to-straight", label: 'Straight (" -)' },
      ]}
      run={({ input, preset }) => ({
        output: convertSmartQuotes(input, preset === "to-straight" ? "to-straight" : "to-curly"),
        summary: "Converted quote style",
      })}
    />
  );
}

export const tool: Tool = {
  id: "smart-quotes",
  name: "Smart Quotes",
  category: "text",
  description: "Switch between typographic curly quotes/em-dashes and clean straight quotes.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["smart quotes", "curly quotes", "straighten quotes", "em dash converter"],
  guide: {
    whatItDoes: "Converts straight ASCII quotes & double hyphens to curly book typography or back.",
    steps: ["Paste text.", "Choose Curly or Straight mode.", "Click Convert quotes."],
    tips: ["Straighten quotes before pasting snippets into JSON, SQL, or terminal commands."],
    goodToKnow: "Handles both single quotes and double quotes.",
  },
  component: ToolView,
};
