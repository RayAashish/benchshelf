import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { parseQueryString } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Parse query string"
      inputLabel="URL OR QUERY STRING"
      exampleInput="?page=2&filter=active&q=hello%20world"
      outputExt="json"
      run={({ input }) => ({
        output: parseQueryString(input),
        summary: "Parsed query parameters as JSON",
      })}
    />
  );
}

export const tool: Tool = {
  id: "query-string-parser",
  name: "Query String Parser",
  category: "developer",
  description: "Convert URL query parameters (?a=1&b=hello) into structured readable JSON.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["parse query string", "url params to json", "decode query params"],
  guide: {
    whatItDoes: "Decodes URL query parameters cleanly into a JSON object.",
    steps: ["Paste a full URL or ?key=value query string.", "Click Parse query string."],
    tips: ["Handles %20 spaces and URL-encoded characters cleanly."],
    goodToKnow: "Offline URLSearchParams parsing.",
  },
  component: ToolView,
};
