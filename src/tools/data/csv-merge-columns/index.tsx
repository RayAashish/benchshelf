import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { mergeCsvColumns } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Merge columns"
      inputLabel="CSV DATA"
      exampleInput={"first,last,role\nMaya,Patel,Lead\nNoah,Kim,Editor"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      paramFields={[{ id: "sep", label: "Separator", type: "text", defaultValue: " " }]}
      run={({ input, params }) => ({
        output: mergeCsvColumns(input, String(params.sep ?? " ")),
        summary: "Merged first two columns",
      })}
    />
  );
}

export const tool: Tool = {
  id: "csv-merge-columns",
  name: "CSV Merge Columns",
  category: "data",
  description: "Combine the first two columns of a CSV file with your chosen separator.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["merge csv columns", "combine first last name csv", "concat columns"],
  guide: {
    whatItDoes: "Joins columns 1 and 2 in every row while preserving remaining columns.",
    steps: [
      "Load or paste a CSV with at least two columns.",
      "Set a separator (default space).",
      "Click Merge columns.",
    ],
    tips: ["Great for turning separate First Name + Last Name columns into Full Name."],
    goodToKnow: "Does not modify other columns from column 3 onward.",
  },
  component: ToolView,
};
