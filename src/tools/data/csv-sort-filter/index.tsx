import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { sortFilterCsv } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Sort & filter CSV"
      inputLabel="CSV DATA"
      exampleInput={"name,score\nZoe,72\nAdam,98\nMaya,85"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      defaultPreset="asc"
      presets={[
        { value: "asc", label: "Ascending" },
        { value: "desc", label: "Descending" },
      ]}
      paramFields={[
        { id: "col", label: "Sort column index (0-based)", type: "number", defaultValue: 1 },
        { id: "filter", label: "Filter contains (optional)", type: "text", defaultValue: "" },
      ]}
      run={({ input, preset, params }) => ({
        output: sortFilterCsv(input, {
          columnIndex: Number(params.col ?? 0),
          filterText: String(params.filter ?? ""),
          order: preset === "desc" ? "desc" : "asc",
        }),
        summary: "Sorted CSV rows cleanly",
      })}
    />
  );
}

export const tool: Tool = {
  id: "csv-sort-filter",
  name: "CSV Sort Filter",
  category: "data",
  description: "Filter matching rows and sort any column ascending or descending in a CSV.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["sort csv", "filter csv rows", "order csv column"],
  guide: {
    whatItDoes: "Filters CSV rows containing a text match and sorts by your chosen column index.",
    steps: [
      "Paste or load CSV.",
      "Pick Ascending/Descending and optional Filter keyword.",
      "Click Sort & filter.",
    ],
    tips: ["Column indexes start at 0 for the first column."],
    goodToKnow: "Numeric columns sort by numeric value while text columns sort alphabetically.",
  },
  component: ToolView,
};
