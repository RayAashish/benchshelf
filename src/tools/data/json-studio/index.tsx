import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatJsonText } from "../../../core/engines/dataConvert";
import { flattenJsonObject, jsonSortKeysDeep } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Run JSON tool"
      inputLabel="JSON DATA"
      exampleInput={'{"zeta":1,"alpha":{"nested":"ok"}}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      defaultPreset="pretty"
      presets={[
        { value: "pretty", label: "Format" },
        { value: "minify", label: "Minify" },
        { value: "sort", label: "Sort keys" },
        { value: "flatten", label: "Flatten" },
      ]}
      run={({ input, preset }) => {
        if (preset === "minify")
          return { output: formatJsonText(input, "minify").formatted, summary: "Minified JSON" };
        if (preset === "sort")
          return {
            output: JSON.stringify(jsonSortKeysDeep(JSON.parse(input)), null, 2),
            summary: "Sorted keys",
          };
        if (preset === "flatten")
          return { output: flattenJsonObject(input), summary: "Flattened JSON" };
        return { output: formatJsonText(input, "pretty-2").formatted, summary: "Formatted JSON" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-studio",
  name: "JSON Studio",
  category: "data",
  description: "Format, sort keys, minify, or flatten JSON in one calm offline workspace.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["json toolkit", "json studio", "pretty minify sort flatten json"],
  guide: {
    whatItDoes:
      "Combines JSON pretty-printing, minifying, alphabetical key sorting, and flattening.",
    steps: ["Paste or load JSON.", "Pick the operation mode.", "Click Run JSON tool."],
    tips: ["Useful when inspecting unfamiliar API exports."],
    goodToKnow: "Validates syntax on every mode before emitting output.",
  },
  component: ToolView,
};
