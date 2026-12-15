import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanTextWhitespace } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Clean text"
      inputLabel="MESSY TEXT"
      exampleInput={"   Item   1  \n\n   Item   2   "}
      accept={tool.accepts ?? []}
      run={({ input }) => ({
        output: cleanTextWhitespace(input, "full-clean"),
        summary: "Cleaned text formatting",
      })}
    />
  );
}

export const tool: Tool = {
  id: "text-cleaner",
  name: "Text Cleaner",
  category: "text",
  description: "Remove extra spaces, trim line edges, and drop blank rows in one clean pass.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["clean text", "tidy pasted email", "normalize messy text"],
  guide: {
    whatItDoes: "Runs edge trimming, space collapsing, and blank-line removal together.",
    steps: ["Paste messy copied text.", "Click Clean text."],
    tips: ["Great before pasting copied PDFs into emails or forms."],
    goodToKnow: "Runs strictly in memory on your computer.",
  },
  component: ToolView,
};
