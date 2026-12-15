import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-pitch"
      accept={tool.accepts ?? []}
      step2Label="SEMITONES"
      actionLabel="Shift pitch"
      showSemitoneInput
      outputSuffix="-pitched"
    />
  );
}

export const tool: Tool = {
  id: "audio-pitch",
  name: "Audio Pitch",
  category: "media",
  description: "Transpose audio up or down in semitones while keeping playback speed constant.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["pitch shifter", "change song key", "transpose audio", "semitone shift"],
  guide: {
    whatItDoes: "Shifts pitch by -12 to +12 semitones without shortening or lengthening playback.",
    steps: [
      "Select an audio file.",
      "Slide Pitch shift to the number of semitones (+/- 12).",
      "Click Shift pitch.",
    ],
    tips: ["12 semitones equals one full musical octave."],
    goodToKnow: "Extreme pitch shifts (+/- 10 semitones) can sound synthetic on vocals.",
  },
  component: ToolView,
};
