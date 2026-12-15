import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatJsonText } from "../../../core/engines/dataConvert";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="View formatted JSON"
      inputLabel="JSON FILE OR TEXT"
      exampleInput={'{"app":"Benchshelf","features":["local","fast","private"]}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      defaultPreset="pretty-2"
      presets={[
        { value: "pretty-2", label: "2 spaces" },
        { value: "pretty-4", label: "4 spaces" },
      ]}
      run={({ input, preset }) => {
        const res = formatJsonText(input, preset === "pretty-4" ? "pretty-4" : "pretty-2");
        return { output: res.formatted, summary: "Formatted JSON ready" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-viewer",
  name: "JSON Viewer",
  category: "data",
  description: "Explore raw JSON cleanly formatted with 2-space or 4-space indentation.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["view json", "read json file", "pretty json"],
  guide: {
    whatItDoes: "Validates and pretty-prints compressed or messy JSON files for easy reading.",
    steps: [
      "Drop or paste a .json file.",
      "Pick 2 spaces or 4 spaces.",
      "Click Format for reading.",
    ],
    tips: ["Save the formatted copy without overwriting your source file."],
    goodToKnow: "Works even on large API dumps without freezing.",
  },
  component: ToolView,
};
