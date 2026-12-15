import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { dedupeCsvRows } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Remove duplicate rows"
      inputLabel="CSV DATA"
      exampleInput={"email,plan\na@example.com,pro\nb@example.com,free\na@example.com,pro"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      run={({ input }) => {
        const res = dedupeCsvRows(input);
        return {
          output: res.csv,
          summary: `Removed ${res.removedCount} duplicates (${res.keptCount} kept)`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-duplicates",
  name: "CSV Duplicate Remover",
  category: "data",
  description: "Find and remove duplicate rows from a CSV dataset while keeping headers intact.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv dedupe", "remove duplicate csv rows", "unique csv"],
  guide: {
    whatItDoes: "Keeps the first copy of each identical data row and strips repeated duplicates.",
    steps: [
      "Paste CSV text or load a .csv file.",
      "Click Remove duplicate rows.",
      "Copy or save the deduplicated CSV.",
    ],
    tips: ["Use CSV Cleaner first if rows differ only by extra whitespace."],
    goodToKnow: "Preserves original row order cleanly.",
  },
  component: ToolView,
};
