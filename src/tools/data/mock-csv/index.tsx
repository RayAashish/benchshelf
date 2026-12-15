import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { generateMockOutput } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate mock CSV"
      inputLabel="SETTINGS"
      outputExt="csv"
      outputMime="text/csv"
      paramFields={[{ id: "count", label: "Rows (1-500)", type: "number", defaultValue: 10 }]}
      run={({ params }) => {
        const count = Number(params.count ?? 10);
        const csv = generateMockOutput("csv", count);
        return {
          output: csv,
          summary: `Generated ${Math.max(1, Math.min(500, Math.round(count)))} sample rows`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "mock-csv",
  name: "Mock CSV Generator",
  category: "data",
  description: "Generate realistic sample CSV rows of names, emails, cities, and scores offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["mock csv", "fake csv data", "dummy spreadsheet rows"],
  guide: {
    whatItDoes: "Generates clean synthetic CSV rows using a local deterministic seeded generator.",
    steps: ["Set how many rows you want (1 to 500).", "Click Generate CSV."],
    tips: ["Uses safe @example.com emails so real addresses are never mimicked."],
    goodToKnow: "Zero network access; generates data instantly in memory.",
  },
  component: ToolView,
};
