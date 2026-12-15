import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-crop"
      accept={tool.accepts ?? []}
      step2Label="CROP REGION"
      actionLabel="Crop video"
      showDimensions
      showCropOffsets
      defaultWidth={320}
      defaultHeight={240}
      outputSuffix="-cropped"
    />
  );
}

export const tool: Tool = {
  id: "video-crop",
  name: "Video Crop",
  category: "media",
  description: "Crop a rectangular area out of a video clip by width, height, and pixel offset.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["crop video", "trim video frame", "cut out black bars", "video aspect crop"],
  guide: {
    whatItDoes:
      "Keeps a rectangular window (`width x height` starting at `x, y`) across every frame.",
    steps: [
      "Choose or drop a video file.",
      "Set target Width, Height, and top-left offsets (X, Y).",
      "Click Crop video and save the cropped clip.",
    ],
    tips: ["Use Video Inspector first if you are unsure of the source resolution."],
    goodToKnow: "Dimensions automatically pad to even numbers if needed for H.264 compatibility.",
  },
  component: ToolView,
};
