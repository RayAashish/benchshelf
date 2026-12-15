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
  id: "media-info",
  name: "Media Inspector",
  category: "media",
  description:
    "Check container, duration, resolution, codecs, bitrate, and tags of any media file.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".mp3", ".wav", ".m4a", ".flac", ".ogg"],
  keywords: ["media info", "mediainfo", "check video codec", "file resolution bitrate"],
  guide: {
    whatItDoes:
      "Reads stream details, resolution, sample rate, duration, and container tags offline.",
    steps: [
      "Drop any video or audio file.",
      "Click Inspect file.",
      "Review the stream details or export a JSON summary.",
    ],
    tips: ["Use this to verify bitrate and codec before sending files to strict portals."],
    goodToKnow:
      "Parses container metadata directly through bundled ffmpeg (or header analysis in web mode).",
  },
  component: ToolView,
};
