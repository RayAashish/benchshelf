import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { jsonToSql } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert to SQL"
      inputLabel="JSON ARRAY"
      exampleInput={'[{"id":1,"name":"Maya"},{"id":2,"name":"Noah"}]'}
      accept={tool.accepts ?? []}
      outputExt="sql"
      paramFields={[{ id: "table", label: "Table name", type: "text", defaultValue: "items" }]}
      run={({ input, params }) => ({
        output: jsonToSql(input, String(params.table ?? "items")),
        summary: "Generated SQL queries",
      })}
    />
  );
}

export const tool: Tool = {
  id: "json-to-sql",
  name: "JSON to SQL",
  category: "data",
  description: "Convert a JSON array of objects into SQL CREATE TABLE and INSERT queries.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["json to sql", "sql insert from json", "json table to sql"],
  guide: {
    whatItDoes: "Turns JSON objects into escaped SQL schema and INSERT INTO statements.",
    steps: ["Paste a JSON array of objects.", "Enter a table name.", "Click Convert to SQL."],
    tips: ["Missing properties in later objects become NULL safely."],
    goodToKnow: "Escapes apostrophes and quotes cleanly for portable SQL.",
  },
  component: ToolView,
};
