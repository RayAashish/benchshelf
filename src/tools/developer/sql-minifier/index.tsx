import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatSqlQuery } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Minify SQL"
      inputLabel="SQL QUERY"
      exampleInput={"SELECT id, name\nFROM users\nWHERE active = true;"}
      accept={tool.accepts ?? []}
      outputExt="sql"
      run={({ input }) => ({
        output: formatSqlQuery(input, "minify"),
        summary: "Compacted SQL to single line",
      })}
    />
  );
}

export const tool: Tool = {
  id: "sql-minifier",
  name: "SQL Minifier",
  category: "developer",
  description: "Collapse formatted multi-line SQL queries into compact single-line strings.",
  status: "ready",
  tier: "v2",
  accepts: [".sql", ".txt"],
  keywords: ["minify sql", "single line sql query", "compact sql"],
  guide: {
    whatItDoes:
      "Replaces line breaks and redundant whitespace inside SQL queries with single spaces.",
    steps: ["Paste multi-line SQL.", "Click Minify SQL."],
    tips: ["Handy when copying SQL into logs or shell parameters."],
    goodToKnow: "Leaves quoted literals intact cleanly.",
  },
  component: ToolView,
};
