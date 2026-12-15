import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { queryJsonPath } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Run JSONPath query"
      inputLabel="JSON DOCUMENT"
      exampleInput={'{"users":[{"name":"Maya","role":"admin"},{"name":"Noah","role":"user"}]}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      paramFields={[
        { id: "path", label: "Path expression", type: "text", defaultValue: "$.users[*].name" },
      ]}
      run={({ input, params }) => ({
        output: queryJsonPath(input, String(params.path ?? "$")),
        summary: "Extracted query result",
      })}
    />
  );
}

export const tool: Tool = {
  id: "json-path",
  name: "JSON Path",
  category: "data",
  description: "Query JSON objects and arrays locally using dot, wildcard [*], and index paths.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["jsonpath", "query json", "extract field json", "jq offline"],
  guide: {
    whatItDoes:
      "Extracts matching fields or array slices from JSON using expressions like $.items[*].name.",
    steps: ["Paste or load JSON.", "Enter a JSONPath expression.", "Click Run query."],
    tips: ["Use $.users[0] for the first item or $.users[*].email for every email."],
    goodToKnow: "Supports root ($), nested keys, numeric indices [0], and wildcards [*].",
  },
  component: ToolView,
};
