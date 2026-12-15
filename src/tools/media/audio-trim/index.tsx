import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-trim"
      accept={tool.accepts ?? []}
      step2Label="CLIP RANGE"
      actionLabel="Trim audio"
      showTimeWindow
      defaultStartTime="00:00"
      defaultEndTime="00:01"
      outputSuffix="-trimmed"
    />
  );
}

export const tool: Tool = {
  id: "audio-trim",
  name: "Audio Trimmer",
  category: "media",
  description: "Cut a section out of any audio clip by choosing exact start and end times.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["trim audio", "cut mp3", "clip audio", "song cutter", "ringtone maker"],
  guide: {
    whatItDoes: "Keeps only the part of an audio file between your start and end timestamps.",
    steps: [
      "Pick an audio file from your computer.",
      "Enter Start time and End time (like 0:05 and 0:25).",
      "Click Trim audio and save the shortened clip.",
    ],
    tips: [
      "You can enter plain seconds like 12.5 or minutes like 1:30.",
      "Your original file stays untouched.",
    ],
    goodToKnow: "Uses bundled ffmpeg locally; trimmed files keep the same format by default.",
  },
  component: ToolView,
};
