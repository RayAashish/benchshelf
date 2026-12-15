import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { regexUtility } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Escape for regex"
      inputLabel="LITERAL STRING"
      exampleInput="Price: $19.99 (USD) [promo]"
      run={({ input }) => ({
        output: regexUtility("", input, "escape"),
        summary: "Escaped regex characters",
      })}
    />
  );
}

export const tool: Tool = {
  id: "regex-escape",
  name: "Regex Escape",
  category: "developer",
  description: "Escape special regular expression characters (. * + ? [ ] ( ) etc.) cleanly.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["escape regex", "quote regexp string", "literal regex"],
  guide: {
    whatItDoes:
      "Escapes every regex metacharacter so literal strings match safely inside RegExp().",
    steps: ["Paste literal text.", "Click Escape for regex."],
    tips: ["Handy before building dynamic search patterns in code."],
    goodToKnow: "Escapes .*+?^${}()|[]\\ cleanly.",
  },
  component: ToolView,
};
