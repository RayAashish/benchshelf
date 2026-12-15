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
      actionLabel="Generate mock JSON"
      inputLabel="OPTIONS"
      outputExt="json"
      paramFields={[{ id: "count", label: "Count (1-500)", type: "number", defaultValue: 8 }]}
      run={({ params }) => ({
        output: generateMockOutput("json", Number(params.count ?? 8)),
        summary: "Generated sample JSON array",
      })}
    />
  );
}

export const tool: Tool = {
  id: "mock-json",
  name: "Mock JSON Generator",
  category: "developer",
  description: "Generate structured mock JSON user/item arrays locally for frontend testing.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["mock json", "dummy json array", "test api fixture"],
  guide: {
    whatItDoes: "Generates realistic seeded JSON objects using safe @example.com values.",
    steps: ["Set record count (1-500).", "Click Generate mock JSON."],
    tips: ["Deterministic sample fields: id, name, email, city, score, active."],
    goodToKnow: "Runs offline with zero external requests.",
  },
  component: ToolView,
};
