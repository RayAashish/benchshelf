import type { Tool } from "../../../core/types";
import { MediaInspectorView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaInspectorView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      accept={tool.accepts ?? []}
      mode="inspect"
    />
  );
}

export const tool: Tool = {
  id: "video-inspector",
  name: "Video Inspector",
  category: "media",
  description: "Inspect video width, height, frame rate, codec, audio track, and duration.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["video info", "check fps", "check video dimensions", "h264 codec check"],
  guide: {
    whatItDoes: "Reads pixel dimensions, FPS, video/audio codecs, duration, and container bitrate.",
    steps: [
      "Pick any MP4, MOV, MKV, or WebM video.",
      "Click Inspect file.",
      "Review resolution, frame rate, and codec summary.",
    ],
    tips: ["Helpful to verify 1080p / 30fps before cropping or resizing."],
    goodToKnow: "Works quickly even on multi-gigabyte local recordings without re-encoding.",
  },
  component: ToolView,
};
