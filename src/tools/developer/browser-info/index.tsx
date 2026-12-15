import type { Tool } from "../../../core/types";
import { ReferenceToolView } from "../../../core/ui";

function ToolView() {
  return (
    <ReferenceToolView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="system-info"
    />
  );
}

export const tool: Tool = {
  id: "browser-info",
  name: "Browser Info",
  category: "developer",
  description:
    "Inspect app version, offline status, OS platform, display pixels, and CPU threads locally.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["system info", "screen resolution check", "app version hardware"],
  guide: {
    whatItDoes:
      "Desktop-adapted system inspector displaying app build details and hardware metrics offline.",
    steps: [
      "Open System & App Info.",
      "Review your local display, thread count, and version metadata.",
    ],
    tips: ["Confirms network policy is strictly local offline."],
    goodToKnow: "Adapted from web browser-info to desktop without any external IP lookups.",
  },
  component: ToolView,
};
