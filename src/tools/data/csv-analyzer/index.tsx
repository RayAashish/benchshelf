import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeCsv } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Analyze CSV"
      inputLabel="CSV DATA"
      exampleInput={"name,age,city\nAlice,30,Austin\nBob,25,London\nCara,,Austin"}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        const res = analyzeCsv(input);
        return {
          output: res.summaryText,
          summary: `Analyzed ${res.rowCount} rows across ${res.columnCount} columns`,
          stats: [
            { label: "Rows", value: res.rowCount },
            { label: "Columns", value: res.columnCount },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-analyzer",
  name: "CSV Analyzer",
  category: "data",
  description: "Inspect CSV column types, empty cells, unique values, and numeric ranges locally.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv stats", "csv profiler", "column summary", "analyze csv"],
  guide: {
    whatItDoes:
      "Profiles every column in a CSV file for blanks, unique entries, types, and averages.",
    steps: [
      "Paste CSV text or load a .csv file.",
      "Click Analyze CSV.",
      "Review the column report or copy it.",
    ],
    tips: ["Click Try an example to test with sample tabular data immediately."],
    goodToKnow: "Detects commas, semicolons, tabs, and pipe delimiters automatically.",
  },
  component: ToolView,
};
