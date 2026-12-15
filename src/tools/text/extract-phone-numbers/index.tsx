import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract phone numbers"
      inputLabel="NOTES OR DIRECTORY"
      exampleInput="Call (555) 234-5678 or +1 800-555-0199 today."
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = extractTextPattern(input, "phones");
        return { output: res.output, summary: `Found ${res.matches.length} phone number(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "extract-phone-numbers",
  name: "Extract Phone Numbers",
  category: "text",
  description: "Pull formatted phone numbers cleanly from notes, emails, or copied directories.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["extract phone numbers", "grab phone contact list"],
  guide: {
    whatItDoes: "Detects phone-like digit groups with dashes, spaces, parentheses, or + codes.",
    steps: ["Paste notes or contacts.", "Click Extract phone numbers."],
    tips: ["Review extracted rows before importing to contacts."],
    goodToKnow: "Processes everything privately in memory.",
  },
  component: ToolView,
};
