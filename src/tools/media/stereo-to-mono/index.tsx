import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="stereo-to-mono"
      accept={tool.accepts ?? []}
      step2Label="OUTPUT FORMAT"
      actionLabel="Convert to mono"
      defaultPreset="mp3"
      presets={[
        { value: "mp3", label: "MP3" },
        { value: "wav", label: "WAV" },
        { value: "m4a", label: "M4A" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-mono"
      buildRequestOverrides={(preset) => ({ format: preset as "mp3" | "wav" | "m4a" })}
    />
  );
}

export const tool: Tool = {
  id: "stereo-to-mono",
  name: "Stereo to Mono",
  category: "media",
  description: "Mix two-channel stereo audio down into a smaller single-channel mono track.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["stereo to mono", "downmix audio", "single channel mp3", "mono voice"],
  guide: {
    whatItDoes: "Combines left and right audio channels evenly into one mono track.",
    steps: ["Drop a stereo audio file.", "Choose the output format.", "Click Convert to mono."],
    tips: [
      "Helpful when a microphone recorded only on the left channel or you want smaller speech files.",
    ],
    goodToKnow: "Already-mono files pass through safely unchanged as mono.",
  },
  component: ToolView,
};
