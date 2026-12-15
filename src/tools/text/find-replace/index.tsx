import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { findAndReplaceText } from "../../../core/engines/textToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Replace all"
      inputLabel="TEXT"
      exampleInput="Hello Toolbox! Toolbox stays fast and Toolbox is private."
      accept={tool.accepts ?? []}
      paramFields={[
        { id: "find", label: "Find", type: "text", defaultValue: "Toolbox" },
        { id: "replace", label: "Replace with", type: "text", defaultValue: "Benchshelf" },
        {
          id: "ignoreCase",
          label: "Ignore case",
          type: "checkbox",
          defaultValue: false,
          advanced: true,
        },
        {
          id: "useRegex",
          label: "Use regular expression",
          type: "checkbox",
          defaultValue: false,
          advanced: true,
        },
      ]}
      run={({ input, params }) => {
        const res = findAndReplaceText(
          input,
          String(params.find ?? ""),
          String(params.replace ?? ""),
          {
            ignoreCase: Boolean(params.ignoreCase),
            useRegex: Boolean(params.useRegex),
          }
        );
        return { output: res.output, summary: `Replaced ${res.replacements} match(es)` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "find-replace",
  name: "Find Replace",
  category: "text",
  description: "Search and replace words or regular expressions across text with match counts.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["find and replace", "search replace text", "regex replace"],
  guide: {
    whatItDoes:
      "Finds every literal text match (or regex pattern) and substitutes your replacement.",
    steps: [
      "Paste text.",
      "Enter Find and Replace fields.",
      "Toggle case or regex if needed, then click Replace all.",
    ],
    tips: ["Matches inside the entire text block are replaced and counted."],
    goodToKnow:
      "Escapes special characters automatically unless Regular Expression mode is enabled.",
  },
  component: ToolView,
};
