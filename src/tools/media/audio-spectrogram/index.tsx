import type { Tool } from "../../../core/types";
import { MediaInspectorView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaInspectorView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      accept={tool.accepts ?? []}
      mode="spectrogram"
    />
  );
}

export const tool: Tool = {
  id: "audio-spectrogram",
  name: "Audio Spectrogram",
  category: "media",
  description: "Visualize frequencies across time as a clean logarithmic audio spectrogram.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".mp3", ".wav", ".m4a", ".flac", ".ogg"],
  keywords: ["spectrogram", "frequency analyzer", "fft audio graph", "check mp3 cutoff"],
  guide: {
    whatItDoes: "Maps audio frequency energy across time to reveal hums, cutoffs, and harmonics.",
    steps: [
      "Choose an audio or video file.",
      "Click Generate spectrogram.",
      "Inspect the frequency bands or save the image.",
    ],
    tips: ["Useful for spotting 50/60 Hz mains hum or verifying true lossless high frequencies."],
    goodToKnow: "Desktop builds render full FFT color spectrograms locally using bundled ffmpeg.",
  },
  component: ToolView,
};
