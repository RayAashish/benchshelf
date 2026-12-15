import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { validateCsv } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Validate CSV"
      inputLabel="CSV DATA"
      exampleInput={"id,name,role\n1,Maya,Admin\n2,Liam,User"}
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        const res = validateCsv(input);
        return { output: res.report, summary: res.valid ? "Valid CSV" : "Validation error" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-validator",
  name: "CSV Validator",
  category: "data",
  description: "Check CSV files for uneven column counts, unclosed quotes, and structural errors.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["validate csv", "check csv quotes", "csv syntax checker"],
  guide: {
    whatItDoes: "Verifies quoting and confirms every row matches the header's column count.",
    steps: ["Load or paste CSV text.", "Click Validate CSV.", "Review any flagged rows or quotes."],
    tips: ["Unclosed double quotes are one of the most common causes of broken CSV imports."],
    goodToKnow: "Reports exact row numbers for mismatched column counts.",
  },
  component: ToolView,
};
