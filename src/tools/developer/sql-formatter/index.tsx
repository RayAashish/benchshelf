import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatSqlQuery } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format SQL"
      inputLabel="SQL QUERY"
      exampleInput="select id, name, email from users where active = true and role = 'admin' order by name asc limit 20;"
      accept={tool.accepts ?? []}
      outputExt="sql"
      run={({ input }) => ({
        output: formatSqlQuery(input, "format"),
        summary: "Formatted SQL query",
      })}
    />
  );
}

export const tool: Tool = {
  id: "sql-formatter",
  name: "SQL Formatter",
  category: "developer",
  description: "Break dense single-line SQL queries onto clean readable SELECT/FROM/WHERE clauses.",
  status: "ready",
  tier: "v2",
  accepts: [".sql", ".txt"],
  keywords: ["format sql", "pretty print sql query", "sql beautifier"],
  guide: {
    whatItDoes: "Capitalizes core SQL keywords and puts major clauses on clean new lines.",
    steps: ["Paste a SQL query.", "Click Format SQL."],
    tips: ["Helpful when reading logged ORM queries."],
    goodToKnow: "Pure keyword formatting without running against any database.",
  },
  component: ToolView,
};
