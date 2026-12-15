import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertCsvDelimiter } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert to TSV"
      inputLabel="CSV INPUT"
      exampleInput={'name,role,city\n"Patel, Maya",Lead,Austin'}
      accept={tool.accepts ?? []}
      outputExt="tsv"
      run={({ input }) => {
        const res = convertCsvDelimiter(input, "	");
        return { output: res.output, summary: `Converted ${res.rowCount} rows to TSV` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-to-tsv",
  name: "CSV To TSV",
  category: "data",
  description: "Convert comma-separated CSV rows into tab-separated TSV format.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".txt"],
  keywords: ["csv to tsv", "comma to tab separated", "export tsv"],
  guide: {
    whatItDoes: "Rewrites CSV data using literal tab characters between columns.",
    steps: ["Paste CSV text or load a .csv file.", "Click Convert to TSV."],
    tips: ["Tab-separated data pastes cleanly into Google Sheets or Excel cells."],
    goodToKnow: "Properly handles quoted fields containing embedded commas.",
  },
  component: ToolView,
};
