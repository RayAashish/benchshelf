import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-frame"
      accept={tool.accepts ?? []}
      step2Label="TIMESTAMP & FORMAT"
      actionLabel="Grab frame"
      showSingleTimestamp
      defaultStartTime="00:00.2"
      defaultPreset="png"
      presets={[
        { value: "png", label: "PNG (Lossless)" },
        { value: "jpg", label: "JPG (Smaller)" },
      ]}
      outputExtension={(preset) => preset}
      outputSuffix="-frame"
      buildRequestOverrides={(preset) => ({ format: preset as "png" | "jpg" })}
    />
  );
}

export const tool: Tool = {
  id: "video-frame",
  name: "Video Screenshot",
  category: "media",
  description: "Grab a crisp full-resolution still image from any exact timestamp in a video.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["video screenshot", "extract frame", "capture photo from video", "freeze frame png"],
  guide: {
    whatItDoes: "Seeks to your chosen timestamp and saves that exact frame as PNG or JPG.",
    steps: [
      "Pick a video file.",
      "Enter the Timestamp (like 0:05) and choose PNG or JPG.",
      "Click Grab frame.",
    ],
    tips: ["Pick PNG for lossless screenshots or JPG for smaller thumbnails."],
    goodToKnow: "Runs directly on your file without playing or re-encoding the whole movie.",
  },
  component: ToolView,
};
