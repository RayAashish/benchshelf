import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { buildQueryStringFromLines } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Build query string"
      inputLabel="KEY=VALUE LINES"
      exampleInput={"q=hello world\npage=2\nsort=desc"}
      paramFields={[
        {
          id: "base",
          label: "Optional base URL",
          type: "text",
          defaultValue: "https://example.com/search",
        },
      ]}
      run={({ input, params }) => ({
        output: buildQueryStringFromLines(input, String(params.base ?? "")),
        summary: "Built URL query string",
      })}
    />
  );
}

export const tool: Tool = {
  id: "query-string-builder",
  name: "Query String Builder",
  category: "developer",
  description: "Turn simple key=value lines into a URL-encoded query string.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["build query string", "encode url parameters", "key value to query"],
  guide: {
    whatItDoes: "URL-encodes key=value lines into a valid ?key=value&... query string.",
    steps: [
      "Enter key=value pairs (one per line).",
      "Optionally enter a base URL.",
      "Click Build query string.",
    ],
    tips: ["Spaces and special symbols encode safely."],
    goodToKnow: "Builds URL strings strictly locally.",
  },
  component: ToolView,
};
