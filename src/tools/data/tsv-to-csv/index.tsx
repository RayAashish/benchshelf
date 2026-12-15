import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertCsvDelimiter } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert to CSV"
      inputLabel="TSV INPUT"
      exampleInput={"name\\tcity\\nMaya\\tAustin, TX\\nNoah\\tLondon"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      run={({ input }) => {
        const res = convertCsvDelimiter(input, ",");
        return { output: res.output, summary: `Converted ${res.rowCount} rows to CSV` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "tsv-to-csv",
  name: "TSV to CSV",
  category: "data",
  description: "Convert tab-separated TSV spreadsheets back into standard comma-separated CSV.",
  status: "ready",
  tier: "v2",
  accepts: [".tsv", ".txt"],
  keywords: ["tsv to csv", "tab to comma", "convert tsv"],
  guide: {
    whatItDoes: "Converts tab-delimited columns cleanly into quoted CSV format.",
    steps: ["Paste TSV rows or load a .tsv file.", "Click Convert to CSV."],
    tips: ["Cells containing commas are automatically wrapped in double quotes."],
    goodToKnow: "Handles large tab-separated exports locally.",
  },
  component: ToolView,
};
