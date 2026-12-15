import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { regexUtility } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Extract matches"
      inputLabel="TEXT OR LOGS"
      exampleInput="Fixed BENCH-101, waiting on BENCH-204 and UI-19."
      paramFields={[
        { id: "pattern", label: "Regex pattern", type: "text", defaultValue: "\\b[A-Z]+-\\d+\\b" },
        { id: "flags", label: "Flags", type: "text", defaultValue: "g", advanced: true },
      ]}
      run={({ input, params }) => ({
        output: regexUtility(
          String(params.pattern ?? ""),
          input,
          "extract",
          String(params.flags ?? "g")
        ),
        summary: "Extracted regex matches",
      })}
    />
  );
}

export const tool: Tool = {
  id: "regex-match-extractor",
  name: "Regex Match Extractor",
  category: "developer",
  description: "Extract every match of a regular expression across pasted text or logs.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["extract regex matches", "grep text offline", "regex findall"],
  guide: {
    whatItDoes:
      "Runs your regular expression locally against text and lists all matches one per line.",
    steps: ["Paste input text.", "Enter a regular expression pattern.", "Click Extract matches."],
    tips: ["Example pattern: \\b[A-Z]{2,}-\\d+\\b extracts Jira-style ticket IDs."],
    goodToKnow: "Runs directly via JS RegExp cleanly in your browser/app.",
  },
  component: ToolView,
};
