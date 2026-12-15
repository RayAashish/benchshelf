import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-volume"
      accept={tool.accepts ?? []}
      step2Label="VOLUME LEVEL"
      actionLabel="Adjust volume"
      showFactorInput={{
        label: "Volume multiplier",
        min: 0.1,
        max: 4.0,
        step: 0.1,
        defaultValue: 1.5,
        unit: "x",
      }}
      outputSuffix="-volume"
    />
  );
}

export const tool: Tool = {
  id: "audio-volume",
  name: "Audio Volume",
  category: "media",
  description: "Make a quiet recording louder or turn down an overly loud audio file.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["boost volume", "increase mp3 volume", "louder audio", "quieter sound", "audio gain"],
  guide: {
    whatItDoes: "Adjusts overall loudness cleanly with a volume multiplier.",
    steps: [
      "Drop or select your audio file.",
      "Adjust the Volume multiplier slider (1.5x louder, 0.5x quieter).",
      "Click Adjust volume to export the updated track.",
    ],
    tips: ["For speech recordings, also try Normalize Audio so peaks never clip."],
    goodToKnow:
      "Very large boosts on already-loud music can introduce clipping; stay near 1.25x-1.8x if unsure.",
  },
  component: ToolView,
};
