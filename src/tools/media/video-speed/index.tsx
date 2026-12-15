import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-speed"
      accept={tool.accepts ?? []}
      step2Label="VIDEO SPEED"
      actionLabel="Change video speed"
      showFactorInput={{
        label: "Playback speed",
        min: 0.25,
        max: 4.0,
        step: 0.25,
        defaultValue: 2.0,
        unit: "x",
      }}
      outputSuffix="-speed"
    />
  );
}

export const tool: Tool = {
  id: "video-speed",
  name: "Video Speed",
  category: "media",
  description: "Make a video play faster for timelapses or slower in smooth slow motion.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["speed up video", "slow motion video", "timelapse", "fast forward mp4"],
  guide: {
    whatItDoes: "Adjusts both video frame pacing and audio speed smoothly from 0.25x to 4.0x.",
    steps: [
      "Drop a video clip.",
      "Pick a speed multiplier with the slider.",
      "Click Change video speed.",
    ],
    tips: ["2x or 3x turns long walk-throughs into quick previews."],
    goodToKnow: "Silent videos (with no audio track) automatically skip audio filtering cleanly.",
  },
  component: ToolView,
};
