import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { splitCsvFirstColumn } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Split column"
      inputLabel="CSV DATA"
      exampleInput={"full_name,team\nMaya Patel,Core\nLiam Chen,Docs"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      paramFields={[{ id: "sep", label: "Split on", type: "text", defaultValue: " " }]}
      run={({ input, params }) => ({
        output: splitCsvFirstColumn(input, String(params.sep ?? " ")),
        summary: "Split first column into two columns",
      })}
    />
  );
}

export const tool: Tool = {
  id: "csv-split-column",
  name: "CSV Split Column",
  category: "data",
  description: "Split a combined CSV column (like Full Name) into two separate columns.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["split csv column", "separate full name first last csv", "split cell"],
  guide: {
    whatItDoes: "Splits column 1 at the first occurrence of your separator into two new columns.",
    steps: [
      "Load or paste CSV data.",
      "Enter separator character (default space).",
      "Click Split column.",
    ],
    tips: ["Works cleanly on 'First Last' or 'City, State' cells."],
    goodToKnow: "Extra columns after column 1 are kept intact.",
  },
  component: ToolView,
};
