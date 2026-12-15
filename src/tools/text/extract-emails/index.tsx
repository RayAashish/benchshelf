import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { extractTextPattern } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract emails"
      inputLabel="TEXT WITH EMAILS"
      exampleInput="Contact maya@example.com or team-support@example.org (cc maya@example.com)."
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = extractTextPattern(input, "emails");
        return { output: res.output, summary: `Found ${res.matches.length} unique email(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "extract-emails",
  name: "Extract Emails",
  category: "text",
  description: "Pull every unique email address out of messy text, logs, or copied lists.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["extract emails", "grab email addresses", "email finder text"],
  guide: {
    whatItDoes: "Scans pasted text and extracts a deduplicated list of email addresses.",
    steps: ["Paste messy text.", "Click Extract emails."],
    tips: ["Useful for cleaning up copied CC lines or notes."],
    goodToKnow: "All scanning happens offline on your computer.",
  },
  component: ToolView,
};
