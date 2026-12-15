import type { Tool } from "../../../core/types";
import { MediaRecorderView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaRecorderView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      mode="webcam"
    />
  );
}

export const tool: Tool = {
  id: "webcam-recorder",
  name: "Webcam Recorder",
  category: "media",
  description: "Record video clips from your camera locally without cloud apps or sign-ins.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["webcam recorder", "record camera video", "mac webcam video", "local video note"],
  guide: {
    whatItDoes: "Captures webcam video (and optional microphone audio) straight into local memory.",
    steps: [
      "Choose whether to include microphone audio.",
      "Click Start recording to open the camera preview and begin.",
      "Click Stop recording, review playback, and click Save recording.",
    ],
    tips: ["Wait a moment after clicking Save for WebM/MP4 file writing to complete."],
    goodToKnow:
      "Requires explicit macOS Camera permission; no recording occurs until you press Start recording.",
  },
  component: ToolView,
};
