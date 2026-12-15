import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-joiner"
      accept={tool.accepts ?? []}
      multiple
      step2Label="OUTPUT FORMAT"
      actionLabel="Join audio files"
      defaultPreset="mp3"
      presets={[
        { value: "mp3", label: "MP3" },
        { value: "wav", label: "WAV" },
        { value: "m4a", label: "M4A" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-joined"
      buildRequestOverrides={(preset) => ({ format: preset as "mp3" | "wav" | "m4a" })}
    />
  );
}

export const tool: Tool = {
  id: "audio-joiner",
  name: "Audio Joiner",
  category: "media",
  description: "Combine two or more audio tracks into one seamless file in the order you set.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["merge audio", "join mp3", "combine songs", "stitch audio tracks", "concat audio"],
  guide: {
    whatItDoes: "Joins multiple audio clips back-to-back into a single continuous track.",
    steps: [
      "Add two or more audio files.",
      "Use Up and Down buttons to set playback order.",
      "Choose an output format and click Join audio files.",
    ],
    tips: ["Different formats like MP3 and WAV can be mixed together seamlessly."],
    goodToKnow:
      "Audio streams are normalized to stereo 44.1 kHz before concatenation for glitch-free joins.",
  },
  component: ToolView,
};
