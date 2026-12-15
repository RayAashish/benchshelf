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
      actionLabel="Generate sample data"
      inputLabel="OPTIONS"
      outputExt="json"
      defaultPreset="json"
      presets={[
        { value: "json", label: "JSON" },
        { value: "csv", label: "CSV" },
      ]}
      paramFields={[
        { id: "count", label: "Record count (1-500)", type: "number", defaultValue: 10 },
      ]}
      run={({ preset, params }) => {
        const fmt = preset === "csv" ? "csv" : "json";
        const n = Number(params.count ?? 10);
        return {
          output: generateMockOutput(fmt, n),
          summary: `Generated ${fmt.toUpperCase()} sample records`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "mock-data-generator",
  name: "Mock Data Generator",
  category: "data",
  description: "Create dummy CSV or JSON sample datasets locally for spreadsheets and app demos.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["mock data", "sample dataset", "fake test data json csv"],
  guide: {
    whatItDoes: "Generates structured dummy user records in either JSON or CSV format.",
    steps: ["Pick JSON or CSV format.", "Choose row count (1-500).", "Click Generate sample data."],
    tips: ["All generated addresses end in @example.com."],
    goodToKnow: "Deterministic PRNG output needs no internet connection.",
  },
  component: ToolView,
};
