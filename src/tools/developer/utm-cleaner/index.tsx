import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { cleanTrackingUrl } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Strip UTM parameters"
      inputLabel="CAMPAIGN URL"
      exampleInput="https://example.com/pricing?utm_source=mail&utm_campaign=launch&plan=free"
      run={({ input }) => ({ output: cleanTrackingUrl(input), summary: "Cleaned UTM parameters" })}
    />
  );
}

export const tool: Tool = {
  id: "utm-cleaner",
  name: "UTM Cleaner",
  category: "developer",
  description: "Remove UTM marketing campaign parameters from links cleanly offline.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["remove utm", "strip campaign tags", "clean link"],
  guide: {
    whatItDoes: "Removes utm_source, utm_medium, utm_campaign, utm_term, and utm_content.",
    steps: ["Paste a URL.", "Click Strip UTM tags."],
    tips: ["Also strips fbclid, gclid, and igshid trackers cleanly."],
    goodToKnow: "Runs offline without visiting the link.",
  },
  component: ToolView,
};
