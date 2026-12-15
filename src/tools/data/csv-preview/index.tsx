import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeCsv, formatCsvTable } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Preview CSV"
      inputLabel="CSV FILE"
      exampleInput={"Product,Price,Stock\nDesk Lamp,29.99,42\nNotebook,8.50,150"}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        const meta = analyzeCsv(input);
        return {
          output: formatCsvTable(input),
          summary: `Previewing ${meta.rowCount} rows × ${meta.columnCount} columns`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-preview",
  name: "CSV Preview",
  category: "data",
  description: "Inspect and format spreadsheet CSV/TSV exports into a clean readable grid.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv viewer", "preview csv table", "read csv cleanly"],
  guide: {
    whatItDoes: "Formats raw CSV rows into aligned columns with row and column totals.",
    steps: ["Drop or paste CSV data.", "Click Preview CSV."],
    tips: ["Works offline without opening heavy spreadsheet software."],
    goodToKnow: "Supports quoted cells, embedded commas, and UTF-8 text.",
  },
  component: ToolView,
};
