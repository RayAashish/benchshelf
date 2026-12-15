import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-resize"
      accept={tool.accepts ?? []}
      step2Label="TARGET SIZE"
      actionLabel="Resize video"
      showDimensions
      defaultWidth={1280}
      defaultHeight={720}
      presets={[
        { value: "720p", label: "720p (1280x720)" },
        { value: "1080p", label: "1080p (1920x1080)" },
        { value: "480p", label: "480p (854x480)" },
        { value: "custom", label: "Custom" },
      ]}
      outputSuffix="-resized"
      buildRequestOverrides={(preset, _f, st) => {
        if (preset === "1080p") return { width: 1920, height: 1080 };
        if (preset === "720p") return { width: 1280, height: 720 };
        if (preset === "480p") return { width: 854, height: 480 };
        return { width: st.width, height: st.height };
      }}
    />
  );
}

export const tool: Tool = {
  id: "video-resize",
  name: "Video Resize",
  category: "media",
  description: "Scale any video down to 1080p, 720p, 480p, or custom dimensions locally.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["resize video", "scale mp4", "downscale 4k to 1080p", "video resolution"],
  guide: {
    whatItDoes: "Resizes video frames cleanly using Lanczos scaling to your chosen size.",
    steps: [
      "Select a video file.",
      "Choose a preset (1080p, 720p, 480p) or enter custom pixels.",
      "Click Resize video.",
    ],
    tips: [
      "720p (1280x720) shrinks file sizes dramatically while staying sharp on laptops and phones.",
    ],
    goodToKnow:
      "Odd pixel counts are rounded up to even dimensions so H.264 players always decode cleanly.",
  },
  component: ToolView,
};
