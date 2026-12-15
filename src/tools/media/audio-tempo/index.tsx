import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-tempo"
      accept={tool.accepts ?? []}
      step2Label="TEMPO MULTIPLIER"
      actionLabel="Change tempo"
      showFactorInput={{
        label: "Tempo (keeps pitch)",
        min: 0.25,
        max: 3.0,
        step: 0.05,
        defaultValue: 1.25,
        unit: "x",
      }}
      outputSuffix="-tempo"
    />
  );
}

export const tool: Tool = {
  id: "audio-tempo",
  name: "Audio Tempo",
  category: "media",
  description: "Change music or speech tempo smoothly without altering the original pitch.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["tempo changer", "change song tempo", "keep pitch speed up", "time stretch audio"],
  guide: {
    whatItDoes: "Time-stretches audio between 0.25x and 3.0x while preserving musical pitch.",
    steps: [
      "Drop your audio file.",
      "Pick the tempo multiplier (for example 1.2x faster).",
      "Click Change tempo.",
    ],
    tips: ["Useful for transcribing fast speech or practicing instruments slower."],
    goodToKnow: "Chained ffmpeg atempo filters avoid extreme distortion across wide speed changes.",
  },
  component: ToolView,
};
