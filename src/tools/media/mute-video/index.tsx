import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="mute-video"
      accept={tool.accepts ?? []}
      actionLabel="Mute video"
      outputSuffix="-muted"
    />
  );
}

export const tool: Tool = {
  id: "mute-video",
  name: "Mute Video",
  category: "media",
  description:
    "Remove the sound track completely from any video file without losing picture quality.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["remove audio from video", "mute mp4", "strip video sound", "silent video"],
  guide: {
    whatItDoes: "Strips audio tracks from MP4, MOV, MKV, or WebM videos cleanly.",
    steps: [
      "Drop the video file you want to silence.",
      "Click Mute video.",
      "Save your silent copy.",
    ],
    tips: ["Video frames are stream-copied without slow re-encoding, so it finishes quickly."],
    goodToKnow: "Your original video with sound remains untouched on disk.",
  },
  component: ToolView,
};
