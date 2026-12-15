import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateSqlInClause } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Build SQL IN (...)"
      inputLabel="VALUES OR IDS"
      exampleInput={"101\n102\n103"}
      paramFields={[
        {
          id: "quote",
          label: "Quote numbers as strings too",
          type: "checkbox",
          defaultValue: false,
        },
      ]}
      run={({ input, params }) => ({
        output: generateSqlInClause(input, Boolean(params.quote)),
        summary: "Built SQL IN clause",
      })}
    />
  );
}

export const tool: Tool = {
  id: "sql-in-clause",
  name: "SQL IN Clause Generator",
  category: "developer",
  description: "Turn a newline or comma list of IDs or names into a SQL IN (...) clause.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".csv"],
  keywords: ["sql in clause", "ids to sql list", "excel column to sql in"],
  guide: {
    whatItDoes:
      "Formats raw lines of values into escaped SQL IN ('a', 'b') or numeric IN (1, 2) syntax.",
    steps: ["Paste values (one per line or comma separated).", "Click Build SQL IN clause."],
    tips: ["Numeric IDs remain unquoted unless 'Always quote strings' is checked."],
    goodToKnow: "Escapes embedded single quotes cleanly.",
  },
  component: ToolView,
};
