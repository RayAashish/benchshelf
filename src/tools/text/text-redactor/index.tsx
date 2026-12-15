import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { redactSensitiveText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Redact sensitive items"
      inputLabel="SENSITIVE TEXT OR LOGS"
      exampleInput="User alice@example.com (192.168.1.44) called +1 555-019-2834."
      accept={tool.accepts ?? []}
      run={({ input }) => {
        const res = redactSensitiveText(input);
        return { output: res.output, summary: `Redacted ${res.redactedCount} sensitive item(s)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "text-redactor",
  name: "Text Redactor",
  category: "text",
  description: "Mask email addresses, phone numbers, and IP addresses in text before sharing.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["redact text", "hide emails phone numbers", "anonymize logs privacy"],
  guide: {
    whatItDoes: "Replaces sensitive email, IPv4, and phone patterns with clean [REDACTED] tags.",
    steps: ["Paste logs, notes, or support tickets.", "Click Redact sensitive text."],
    tips: ["Review your output briefly before sharing externally in case custom names remain."],
    goodToKnow: "All pattern detection runs offline on your CPU.",
  },
  component: ToolView,
};
