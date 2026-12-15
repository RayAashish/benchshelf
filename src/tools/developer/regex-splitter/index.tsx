import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { regexUtility } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Split text"
      inputLabel="INPUT STRING"
      exampleInput="alpha, beta; gamma | delta"
      paramFields={[
        { id: "pattern", label: "Split regex", type: "text", defaultValue: "\\s*[,;|]\\s*" },
      ]}
      run={({ input, params }) => ({
        output: regexUtility(String(params.pattern ?? ""), input, "split"),
        summary: "Split text on pattern",
      })}
    />
  );
}

export const tool: Tool = {
  id: "regex-splitter",
  name: "Regex Splitter",
  category: "developer",
  description: "Split text into separate lines wherever a regular expression pattern matches.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["regex split", "split text on pattern", "tokenize string"],
  guide: {
    whatItDoes:
      "Splits text across delimiters defined by a regex pattern and prints tokens one per line.",
    steps: ["Paste text.", "Enter separator regex pattern.", "Click Split text."],
    tips: ["Pattern [,;|]+ splits mixed delimiters in one go."],
    goodToKnow: "All regex evaluation happens locally.",
  },
  component: ToolView,
};
