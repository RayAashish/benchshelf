import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateSqlInsert } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate SQL INSERT"
      inputLabel="JSON OBJECT ROW"
      exampleInput={'{"id":42,"name":"Maya Patel","active":true}'}
      outputExt="sql"
      paramFields={[{ id: "table", label: "Table name", type: "text", defaultValue: "users" }]}
      run={({ input, params }) => ({
        output: generateSqlInsert(String(params.table ?? "users"), input),
        summary: "Generated SQL INSERT",
      })}
    />
  );
}

export const tool: Tool = {
  id: "sql-insert-generator",
  name: "SQL INSERT Generator",
  category: "developer",
  description: "Convert a JSON object of column-values into an escaped SQL INSERT INTO query.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["sql insert generator", "json object to sql insert"],
  guide: {
    whatItDoes:
      "Generates an escaped SQL INSERT INTO table (cols) VALUES (...) statement from a JSON record.",
    steps: ["Paste a JSON object.", "Enter the table name.", "Click Generate INSERT."],
    tips: ["For arrays of multiple objects, use JSON to SQL."],
    goodToKnow: "Escapes apostrophes and preserves numbers, booleans, and NULL.",
  },
  component: ToolView,
};
