import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="normalize-audio"
      accept={tool.accepts ?? []}
      step2Label="OUTPUT FORMAT"
      actionLabel="Normalize audio"
      defaultPreset="mp3"
      presets={[
        { value: "mp3", label: "MP3" },
        { value: "wav", label: "WAV" },
        { value: "flac", label: "FLAC" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-normalized"
      buildRequestOverrides={(preset) => ({ format: preset as "mp3" | "wav" | "flac" })}
    />
  );
}

export const tool: Tool = {
  id: "normalize-audio",
  name: "Normalize Audio",
  category: "media",
  description:
    "Balance audio loudness automatically to broadcast-friendly volume without clipping.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: [
    "normalize audio",
    "loudness",
    "level podcast volume",
    "even audio volume",
    "loudnorm",
  ],
  guide: {
    whatItDoes: "Applies standard two-pass-style EBU R128 loudness normalization (-16 LUFS).",
    steps: [
      "Drop your recording or podcast clip.",
      "Pick the output format you want.",
      "Click Normalize audio.",
    ],
    tips: ["Great for making spoken interviews match the same comfortable listening level."],
    goodToKnow: "True peak limiting at -1.5 dBTP keeps louder peaks from distorting.",
  },
  component: ToolView,
};
