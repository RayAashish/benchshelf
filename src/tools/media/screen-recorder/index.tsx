import type { Tool } from "../../../core/types";
import { MediaRecorderView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaRecorderView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="screen"
    />
  );
}

export const tool: Tool = {
  id: "screen-recorder",
  name: "Screen Recorder",
  category: "media",
  description: "Capture a screen, app window, or display clip locally when your view allows it.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["screen recorder", "capture screen video", "mac screen capture", "record window"],
  guide: {
    whatItDoes:
      "Records a chosen screen or window locally when you explicitly press Start recording.",
    steps: [
      "Click Start recording and pick a window or screen in the macOS prompt.",
      "Click Stop recording when done.",
      "Preview your clip and save it locally.",
    ],
    tips: ["Trim or compress your saved capture afterward using Trim Video or Compress Video."],
    goodToKnow:
      "On macOS, enable Benchshelf under System Settings -> Privacy & Security -> Screen Recording. If WebKit restricts display capture in a desktop window, record via QuickTime and edit here.",
  },
  component: ToolView,
};
