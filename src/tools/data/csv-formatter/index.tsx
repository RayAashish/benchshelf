import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatCsvTable } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Format table"
      inputLabel="CSV DATA"
      exampleInput={"Name,Role,City\nMaya,Designer,Austin\nLiam,Engineer,London"}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => ({ output: formatCsvTable(input), summary: "Formatted readable table" })}
    />
  );
}

export const tool: Tool = {
  id: "csv-formatter",
  name: "CSV Formatter",
  category: "data",
  description: "Align CSV columns cleanly into a readable plain-text monospaced table.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["format csv", "pretty print csv", "ascii table from csv", "align csv"],
  guide: {
    whatItDoes: "Pads every CSV column to equal width so rows line up cleanly in plain text.",
    steps: [
      "Load or paste CSV.",
      "Click Format table.",
      "Copy into docs, Slack, or Markdown notes.",
    ],
    tips: ["Works with tab-delimited copies from spreadsheets too."],
    goodToKnow: "Formatting changes visual display only and leaves no remote traces.",
  },
  component: ToolView,
};
