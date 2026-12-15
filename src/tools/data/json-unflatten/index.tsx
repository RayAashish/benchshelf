import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { unflattenJsonObject } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Unflatten JSON"
      inputLabel="FLAT JSON"
      exampleInput={'{"user.name":"Maya","user.tags[0]":"local","user.tags[1]":"fast"}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      paramFields={[{ id: "sep", label: "Separator", type: "text", defaultValue: "." }]}
      run={({ input, params }) => ({
        output: unflattenJsonObject(input, String(params.sep || ".")),
        summary: "Expanded flat JSON",
      })}
    />
  );
}

export const tool: Tool = {
  id: "json-unflatten",
  name: "JSON Unflatten",
  category: "data",
  description: "Expand flat dot-notation keys back into a structured nested JSON object.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["unflatten json", "dot notation to nested json"],
  guide: {
    whatItDoes: "Reconstructs nested objects and arrays from dot and bracket path keys.",
    steps: ["Paste flat key-value JSON.", "Click Unflatten JSON."],
    tips: ["Useful after converting flat CSV rows back to nested objects."],
    goodToKnow: "Bracket indices like [0] recreate arrays cleanly.",
  },
  component: ToolView,
};
