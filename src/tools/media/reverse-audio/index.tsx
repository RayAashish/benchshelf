import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="reverse-audio"
      accept={tool.accepts ?? []}
      step2Label="OUTPUT FORMAT"
      actionLabel="Reverse audio"
      defaultPreset="mp3"
      presets={[
        { value: "mp3", label: "MP3" },
        { value: "wav", label: "WAV" },
        { value: "m4a", label: "M4A" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-reversed"
      buildRequestOverrides={(preset) => ({ format: preset as "mp3" | "wav" | "m4a" })}
    />
  );
}

export const tool: Tool = {
  id: "reverse-audio",
  name: "Reverse Audio",
  category: "media",
  description: "Play any audio recording backward and save the reversed track locally.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["reverse audio", "play song backwards", "backwards sound effect"],
  guide: {
    whatItDoes: "Reverses audio samples from end to start cleanly.",
    steps: ["Drop an audio track.", "Choose your preferred output format.", "Click Reverse audio."],
    tips: ["Works nicely for reverse cymbal risers and creative sound design."],
    goodToKnow:
      "Long uncompressed tracks load briefly in memory inside ffmpeg to reverse sample order.",
  },
  component: ToolView,
};
