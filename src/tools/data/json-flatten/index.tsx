import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { flattenJsonObject } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Flatten JSON"
      inputLabel="NESTED JSON"
      exampleInput={'{"user":{"name":"Maya","tags":["local","fast"]}}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      paramFields={[{ id: "sep", label: "Separator", type: "text", defaultValue: "." }]}
      run={({ input, params }) => ({
        output: flattenJsonObject(input, String(params.sep || ".")),
        summary: "Flattened JSON object",
      })}
    />
  );
}

export const tool: Tool = {
  id: "json-flatten",
  name: "JSON Flatten",
  category: "data",
  description: "Flatten deeply nested JSON objects and arrays into clean dot-notation key-values.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["flatten json", "nested json to flat dot notation"],
  guide: {
    whatItDoes: "Turns multi-level nested JSON objects into a flat key-value JSON map.",
    steps: ["Paste nested JSON.", "Set a separator (default dot '.').", "Click Flatten JSON."],
    tips: ["Reverse this anytime with JSON Unflatten."],
    goodToKnow: "Arrays become indexed keys like items[0].name.",
  },
  component: ToolView,
};
