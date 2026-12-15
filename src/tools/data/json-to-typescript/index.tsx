import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { jsonToTypeScript } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate TypeScript"
      inputLabel="JSON SAMPLE"
      exampleInput={'{"id":1,"user":{"name":"Maya","active":true},"tags":["local"]}'}
      accept={tool.accepts ?? []}
      outputExt="ts"
      paramFields={[
        { id: "root", label: "Root interface name", type: "text", defaultValue: "Root" },
      ]}
      run={({ input, params }) => ({
        output: jsonToTypeScript(input, String(params.root || "Root")),
        summary: "Generated TypeScript interfaces",
      })}
    />
  );
}

export const tool: Tool = {
  id: "json-to-typescript",
  name: "JSON to Typescript",
  category: "data",
  description: "Generate clean TypeScript interfaces automatically from any JSON sample.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["json to ts", "json to typescript interface", "generate types from json"],
  guide: {
    whatItDoes:
      "Walks JSON values and nested objects to generate matching TypeScript interface definitions.",
    steps: [
      "Paste sample JSON.",
      "Set root interface name (default Root).",
      "Click Generate TypeScript.",
    ],
    tips: ["Arrays inspect the first item to type T[] accurately."],
    goodToKnow: "Runs completely offline with clean named nested interfaces.",
  },
  component: ToolView,
};
