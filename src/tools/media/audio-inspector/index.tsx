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
  id: "audio-inspector",
  name: "Audio Inspector",
  category: "media",
  description: "Inspect sample rate, channel layout, bitrate, duration, and codec of audio files.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["audio info", "check sample rate", "mp3 bitrate checker", "mono or stereo"],
  guide: {
    whatItDoes: "Displays audio format details including Hz sample rate, channels, and codec.",
    steps: [
      "Pick an audio file (MP3, WAV, FLAC, M4A, OGG).",
      "Click Inspect file.",
      "View stream specs or save JSON.",
    ],
    tips: ["Check here whether a track is 44100 Hz or 48000 Hz before mixing."],
    goodToKnow: "Inspects headers completely locally with zero uploads.",
  },
  component: ToolView,
};
