import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanCsv } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Clean CSV"
      inputLabel="MESSY CSV"
      exampleInput={"name, city \n Alice , Austin\n\nBob,   Berlin"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      outputMime="text/csv"
      run={({ input }) => {
        const res = cleanCsv(input);
        return { output: res.csv, summary: `Cleaned ${res.rowCount} rows` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-cleaner",
  name: "CSV Cleaner",
  category: "data",
  description: "Trim messy spaces, drop blank rows, and pad ragged CSV rows evenly.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["clean csv", "fix messy csv", "normalize csv columns", "remove empty rows csv"],
  guide: {
    whatItDoes: "Tidies inconsistent spacing, empty lines, and uneven column counts in CSV files.",
    steps: [
      "Load or paste messy CSV data.",
      "Click Clean CSV.",
      "Copy or save the clean CSV file.",
    ],
    tips: ["Helpful before importing exports into Excel, Numbers, or SQL."],
    goodToKnow: "Outputs clean RFC-4180 comma-separated rows.",
  },
  component: ToolView,
};
