import type { Tool } from "../../../core/types";
import { MediaRecorderView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaRecorderView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="voice"
    />
  );
}

export const tool: Tool = {
  id: "voice-recorder",
  name: "Voice Recorder",
  category: "media",
  description: "Record voice notes directly from your microphone and save only when you choose.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["voice recorder", "record mic", "audio memo", "microphone capture offline"],
  guide: {
    whatItDoes:
      "Captures audio locally from your Mac's microphone strictly when you press Start recording.",
    steps: [
      "Click Start recording and approve macOS microphone access if prompted.",
      "Pause or Stop recording whenever you finish.",
      "Listen to your preview and click Save recording.",
    ],
    tips: [
      "Discarded recordings stay in memory only and disappear as soon as you leave or start again.",
    ],
    goodToKnow:
      "Microphone access is requested only on explicit click; never activated in the background.",
  },
  component: ToolView,
};
