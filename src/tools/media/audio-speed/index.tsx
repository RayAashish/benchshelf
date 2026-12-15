import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="audio-speed"
      accept={tool.accepts ?? []}
      step2Label="SPEED"
      actionLabel="Change audio speed"
      showFactorInput={{
        label: "Playback speed",
        min: 0.25,
        max: 3.0,
        step: 0.05,
        defaultValue: 1.5,
        unit: "x",
      }}
      showPreservePitchToggle
      outputSuffix="-speed"
    />
  );
}

export const tool: Tool = {
  id: "audio-speed",
  name: "Audio Speed",
  category: "media",
  description: "Speed up or slow down any audio file from 0.25x up to 3.0x locally.",
  status: "ready",
  tier: "v2",
  accepts: [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus", ".webm"],
  keywords: ["speed up audio", "slow down song", "playback speed", "audio speed changer"],
  guide: {
    whatItDoes: "Changes playback speed, optionally keeping original voice pitch.",
    steps: [
      "Pick an audio file.",
      "Move the Playback speed slider.",
      "Choose whether to preserve pitch inside More options, then click Change speed.",
    ],
    tips: ["Turn on 'Keep original voice pitch' for podcasts and lectures."],
    goodToKnow: "Values from 0.25x to 3.0x work smoothly with chained high-quality resampling.",
  },
  component: ToolView,
};
