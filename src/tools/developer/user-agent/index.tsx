import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { inspectUserAgentString } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Inspect User-Agent"
      inputLabel="USER-AGENT HEADER"
      exampleInput="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
      run={({ input }) => ({
        output: inspectUserAgentString(input),
        summary: "Parsed User-Agent details",
      })}
    />
  );
}

export const tool: Tool = {
  id: "user-agent",
  name: "User-Agent Inspector",
  category: "developer",
  description: "Decode browser engine, OS, and device type from any HTTP User-Agent string.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["user agent parser", "browser string decoder", "check ua string"],
  guide: {
    whatItDoes:
      "Inspects User-Agent headers locally to identify browser engine, OS, and device form factor.",
    steps: ["Paste any User-Agent string.", "Click Inspect User-Agent."],
    tips: ["Handy when debugging logs or API client headers."],
    goodToKnow: "Runs using local pattern matching — no online UA database calls.",
  },
  component: ToolView,
};
