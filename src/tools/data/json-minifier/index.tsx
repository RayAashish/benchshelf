import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatJsonText } from "../../../core/engines/dataConvert";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Minify JSON"
      inputLabel="JSON INPUT"
      exampleInput={`{\n  "name": "Benchshelf",\n  "offline": true\n}`}
      accept={tool.accepts ?? []}
      outputExt="json"
      run={({ input }) => {
        const res = formatJsonText(input, "minify");
        return { output: res.formatted, summary: `Minified to ${res.formatted.length} chars` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-minifier",
  name: "JSON Minifier",
  category: "data",
  description: "Strip all unnecessary whitespace and line breaks from JSON to minimize file size.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["minify json", "compact json", "compress json whitespace"],
  guide: {
    whatItDoes: "Validates JSON syntax and outputs compact single-line JSON.",
    steps: ["Paste or load formatted JSON.", "Click Minify JSON."],
    tips: ["Check the size savings in the green summary bar."],
    goodToKnow: "Rejects invalid JSON cleanly so malformed data is never emitted.",
  },
  component: ToolView,
};
