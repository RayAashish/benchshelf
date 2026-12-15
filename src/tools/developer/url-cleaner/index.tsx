import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanTrackingUrl } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Remove tracking tags"
      inputLabel="MESSY URL"
      exampleInput="https://example.com/article?id=42&utm_source=newsletter&fbclid=abc123"
      run={({ input }) => ({
        output: cleanTrackingUrl(input),
        summary: "Removed tracking parameters",
      })}
    />
  );
}

export const tool: Tool = {
  id: "url-cleaner",
  name: "URL Cleaner",
  category: "developer",
  description: "Strip tracking tags (utm_*, fbclid, gclid) from shared links automatically.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["remove tracking from url", "strip utm", "clean shared link", "remove fbclid"],
  guide: {
    whatItDoes:
      "Deletes common analytics query parameters while keeping functional link arguments intact.",
    steps: ["Paste a cluttered link.", "Click Clean URL."],
    tips: ["Safe before pasting article links in emails or messages."],
    goodToKnow: "Preserves non-tracking query parameters cleanly.",
  },
  component: ToolView,
};
