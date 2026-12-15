import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertCurlCommand } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert cURL"
      inputLabel="CURL COMMAND"
      exampleInput={'curl -X POST "https://api.example.com/items" -d \'{"name":"sample"}\''}
      defaultPreset="fetch"
      presets={[
        { value: "fetch", label: "fetch()" },
        { value: "axios", label: "Axios" },
        { value: "python", label: "Python" },
      ]}
      run={({ input, preset }) => ({
        output: convertCurlCommand(input, preset as "fetch" | "python" | "axios"),
        summary: `Converted curl -> ${preset}`,
      })}
    />
  );
}

export const tool: Tool = {
  id: "curl-converter",
  name: "cURL Converter",
  category: "developer",
  description:
    "Convert a pasted curl command into clean fetch(), Axios, or Python requests code offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["curl to fetch", "curl to python", "curl to axios", "convert curl command"],
  guide: {
    whatItDoes: "Parses curl method, URL, and -d body arguments locally into other code syntaxes.",
    steps: ["Paste a curl command.", "Choose fetch(), Python, or Axios.", "Click Convert curl."],
    tips: ["Produces text snippets only — nothing is ever executed over the network."],
    goodToKnow: "Supports -X method and -d / --data body strings cleanly.",
  },
  component: ToolView,
};
