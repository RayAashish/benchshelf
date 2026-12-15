import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { analyzeCsv, cleanCsv, validateCsv } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Run CSV action"
      inputLabel="CSV INPUT"
      exampleInput={"id,name,score\n1,Maya,92\n2,Noah,87"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      defaultPreset="analyze"
      presets={[
        { value: "analyze", label: "Analyze" },
        { value: "clean", label: "Clean" },
        { value: "validate", label: "Validate" },
      ]}
      run={({ input, preset }) => {
        if (preset === "clean") {
          const r = cleanCsv(input);
          return { output: r.csv, summary: `Cleaned ${r.rowCount} rows` };
        }
        if (preset === "validate") {
          const v = validateCsv(input);
          return { output: v.report, summary: v.valid ? "Valid CSV" : "Issues found" };
        }
        const a = analyzeCsv(input);
        return { output: a.summaryText, summary: `${a.rowCount} rows, ${a.columnCount} columns` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-studio",
  name: "CSV Studio",
  category: "data",
  description: "Clean, analyze, and validate CSV spreadsheets in one offline workspace.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv editor", "csv studio", "clean validate analyze csv"],
  guide: {
    whatItDoes: "Lets you analyze columns, clean formatting, or validate syntax in one tool.",
    steps: [
      "Paste CSV data or pick a file.",
      "Select Analyze, Clean, or Validate mode.",
      "Run and copy/save output.",
    ],
    tips: ["Start with Validate if another app rejected your import."],
    goodToKnow: "100% offline processing with auto delimiter detection.",
  },
  component: ToolView,
};
