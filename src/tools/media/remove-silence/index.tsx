import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="remove-silence"
      accept={tool.accepts ?? []}
      step2Label="OUTPUT FORMAT"
      actionLabel="Remove silence"
      defaultPreset="mp3"
      presets={[
        { value: "mp3", label: "MP3" },
        { value: "wav", label: "WAV" },
        { value: "m4a", label: "M4A" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-tight"
      buildRequestOverrides={(preset) => ({ format: preset as "mp3" | "wav" | "m4a" })}
    />
  );
}

export const tool: Tool = {
  id: "remove-silence",
  name: "Remove Silence",
  category: "media",
  description: "Trim quiet pauses and dead air out of voice memos and recordings.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["trim silence", "remove dead air", "cut quiet pauses", "clean voice recording"],
  guide: {
    whatItDoes:
      "Automatically cuts sustained quiet segments below -45 dB from speech or recordings.",
    steps: [
      "Drop a voice recording or lecture.",
      "Pick the output format.",
      "Click Remove silence.",
    ],
    tips: ["Very useful before sharing long voice notes or podcasts."],
    goodToKnow:
      "Uses a conservative -45 dB threshold and 0.4s gap minimum so natural breathing is kept.",
  },
  component: ToolView,
};
