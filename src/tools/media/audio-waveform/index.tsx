import type { Tool } from "../../../core/types";
import { MediaInspectorView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaInspectorView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      accept={tool.accepts ?? []}
      mode="waveform"
    />
  );
}

export const tool: Tool = {
  id: "audio-waveform",
  name: "Audio Waveform",
  category: "media",
  description: "Turn any audio recording into a clean visual waveform image.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".mp3", ".wav", ".m4a", ".flac", ".ogg"],
  keywords: ["waveform generator", "audio amplitude picture", "sound wave png", "visualize mp3"],
  guide: {
    whatItDoes: "Plots audio amplitude peaks cleanly as a crisp waveform diagram.",
    steps: [
      "Drop an audio or video file.",
      "Click Draw waveform.",
      "Preview it right away and click Save to export.",
    ],
    tips: ["Spot quiet spots or loud peaks visually before trimming."],
    goodToKnow:
      "Desktop exports crisp high-res PNGs via ffmpeg; web preview renders crisp vector SVGs.",
  },
  component: ToolView,
};
