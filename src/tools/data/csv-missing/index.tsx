import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { findCsvMissing } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Scan missing values"
      inputLabel="CSV DATA"
      exampleInput={"name,email,phone\nAlice,a@example.com,555-0100\nBob,,N/A"}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        const res = findCsvMissing(input);
        return { output: res.report, summary: `${res.missingCount} missing value(s) found` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-missing",
  name: "CSV Missing",
  category: "data",
  description: "Scan CSV tables for empty cells, NULL markers, or N/A placeholders.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["find empty cells csv", "missing data csv", "null checker csv"],
  guide: {
    whatItDoes: "Lists the exact row number and column header of every blank or placeholder cell.",
    steps: [
      "Paste CSV data or choose a file.",
      "Click Scan missing values.",
      "Review the row/column list.",
    ],
    tips: ["Catches blanks, 'NA', 'N/A', '-', and 'null' automatically."],
    goodToKnow: "Runs instantly on files with thousands of cells cleanly in memory.",
  },
  component: ToolView,
};
