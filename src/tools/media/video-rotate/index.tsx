import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-rotate"
      accept={tool.accepts ?? []}
      step2Label="ROTATION"
      actionLabel="Rotate video"
      defaultPreset="90"
      presets={[
        { value: "90", label: "90° right" },
        { value: "270", label: "90° left" },
        { value: "180", label: "180°" },
        { value: "fliph", label: "Mirror" },
      ]}
      outputSuffix="-rotated"
      buildRequestOverrides={(preset) => ({ rotation: preset as "90" | "180" | "270" | "fliph" })}
    />
  );
}

export const tool: Tool = {
  id: "video-rotate",
  name: "Video Rotate",
  category: "media",
  description: "Rotate sideways phone videos 90 or 180 degrees or mirror them horizontally.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["rotate video", "fix sideways video", "flip mp4", "mirror video", "transpose"],
  guide: {
    whatItDoes: "Re-orients sideways or upside-down video clips permanently.",
    steps: [
      "Drop your sideways or mirrored video.",
      "Choose how to rotate or flip it.",
      "Click Rotate video.",
    ],
    tips: ["Choose '90 right' if you held your phone sideways and everyone appears tilted left."],
    goodToKnow: "Audio streams copy through cleanly while frames are rotated.",
  },
  component: ToolView,
};
