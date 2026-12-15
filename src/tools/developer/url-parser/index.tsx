import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { parseUrlBreakdown } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Parse URL"
      inputLabel="URL"
      exampleInput="https://example.com:8443/search?q=local+tools&sort=top#results"
      run={({ input }) => ({ output: parseUrlBreakdown(input), summary: "Parsed URL structure" })}
    />
  );
}

export const tool: Tool = {
  id: "url-parser",
  name: "URL Parser",
  category: "developer",
  description: "Break any URL into protocol, host, port, pathname, hash, and query fields.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["parse url", "url breakdown", "inspect query parameters"],
  guide: {
    whatItDoes: "Parses a web URL cleanly into scheme, hostname, port, path, and query pairs.",
    steps: ["Paste a complete URL.", "Click Parse URL."],
    tips: ["Values in query parameters are automatically URL-decoded."],
    goodToKnow: "Never connects to the pasted URL.",
  },
  component: ToolView,
};
