import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { buildRequestSnippet } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      allowEmptyPrimaryInput
      actionLabel="Generate code snippet"
      inputLabel="SETTINGS"
      defaultPreset="GET"
      presets={[
        { value: "GET", label: "GET" },
        { value: "POST", label: "POST" },
        { value: "PUT", label: "PUT" },
      ]}
      paramFields={[
        {
          id: "url",
          label: "Target URL",
          type: "text",
          defaultValue: "https://api.example.com/items",
        },
        {
          id: "header",
          label: "Header",
          type: "text",
          defaultValue: "Content-Type: application/json",
        },
        {
          id: "body",
          label: "JSON Body (for POST/PUT)",
          type: "text",
          defaultValue: '{"name":"demo"}',
        },
      ]}
      run={({ preset, params }) => ({
        output: buildRequestSnippet("httpie", {
          method: preset,
          url: String(params.url ?? "https://api.example.com/items"),
          header: String(params.header ?? ""),
          body: String(params.body ?? ""),
        }),
        summary: `Generated ${preset} snippet cleanly`,
      })}
    />
  );
}

export const tool: Tool = {
  id: "httpie-generator",
  name: "HTTPie Command Generator",
  category: "developer",
  description:
    "Build ready-to-copy HTTPIE request code snippets completely offline (never executes network calls).",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["httpie generator", "api snippet httpie", "code snippet generator"],
  guide: {
    whatItDoes:
      "Formats a ready-to-paste httpie snippet from your chosen HTTP method, URL, header, and body without sending anything online.",
    steps: [
      "Pick HTTP method (GET/POST/PUT).",
      "Enter target endpoint URL (for example https://api.example.com/items).",
      "Click Generate snippet.",
    ],
    tips: ["Benchshelf produces text only — run the snippet yourself in your own terminal or app."],
    goodToKnow: "100% offline text generator; zero HTTP requests are ever made by Benchshelf.",
  },
  component: ToolView,
};
