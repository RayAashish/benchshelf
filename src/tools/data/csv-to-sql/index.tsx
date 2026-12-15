import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { csvToSql } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate SQL"
      inputLabel="CSV DATA"
      exampleInput={"id,name,active\n1,Alice,true\n2,O'Brien,false"}
      accept={tool.accepts ?? []}
      outputExt="sql"
      paramFields={[{ id: "table", label: "Table name", type: "text", defaultValue: "users" }]}
      run={({ input, params }) => ({
        output: csvToSql(input, String(params.table ?? "users")),
        summary: "Generated SQL schema and INSERT statements",
      })}
    />
  );
}

export const tool: Tool = {
  id: "csv-to-sql",
  name: "CSV To SQL",
  category: "data",
  description: "Generate clean CREATE TABLE and INSERT INTO SQL statements from CSV data.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv to sql", "sql insert generator csv", "import csv to postgres sqlite"],
  guide: {
    whatItDoes: "Generates portable SQL schema and escaped INSERT rows from a CSV header and body.",
    steps: ["Paste or load CSV.", "Set your target SQL table name.", "Click Generate SQL."],
    tips: ["Single quotes inside values are automatically escaped as ''."],
    goodToKnow: "Works offline for SQLite, PostgreSQL, and MySQL syntax.",
  },
  component: ToolView,
};
