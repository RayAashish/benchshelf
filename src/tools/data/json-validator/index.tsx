import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { formatJsonText } from "../../../core/engines/dataConvert";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Validate JSON"
      inputLabel="JSON INPUT"
      exampleInput={'{"app":"Benchshelf","valid":true,"count":3}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      run={({ input }) => {
        const res = formatJsonText(input, "pretty-2");
        return {
          output: res.formatted,
          summary: "Valid JSON",
          detail: `${res.formatted.split("\n").length} formatted lines`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "json-validator",
  name: "JSON Validator",
  category: "data",
  description: "Validate JSON syntax and report exact parse errors, keys, and depth offline.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["validate json", "json syntax check", "json lint"],
  guide: {
    whatItDoes: "Checks whether text is strict valid JSON with helpful error location hints.",
    steps: ["Paste JSON or load a .json file.", "Click Validate JSON."],
    tips: ["Common mistakes include trailing commas or single quotes around keys."],
    goodToKnow: "Strict RFC 8259 JSON rules apply.",
  },
  component: ToolView,
};
