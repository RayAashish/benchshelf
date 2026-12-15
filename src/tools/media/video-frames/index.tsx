import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-frames"
      accept={tool.accepts ?? []}
      step2Label="FRAME FORMAT"
      actionLabel="Extract frames ZIP"
      showGifControls
      defaultPreset="png"
      presets={[
        { value: "png", label: "PNG frames" },
        { value: "jpg", label: "JPG frames" },
      ]}
      outputExtension="zip"
      outputSuffix="-frames"
      buildRequestOverrides={(preset, _f, st) => ({
        format: preset as "png" | "jpg",
        fps: st.fps,
        maxFrames: st.maxFrames,
      })}
    />
  );
}

export const tool: Tool = {
  id: "video-frames",
  name: "Video Frame Extractor",
  category: "media",
  description: "Extract a sequence of frames from a video clip into a tidy ZIP archive.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["extract all frames", "video to png sequence", "burst frames zip", "frame sequence"],
  guide: {
    whatItDoes: "Samples frames evenly at your chosen frame rate and bundles them in a single ZIP.",
    steps: [
      "Drop a video clip.",
      "Choose PNG or JPG, and open More options to set FPS and max frames.",
      "Click Extract frames ZIP.",
    ],
    tips: ["Capping Max frames avoids giant folders when extracting from long recordings."],
    goodToKnow: "Up to 200 frames can be packed cleanly per run.",
  },
  component: ToolView,
};
