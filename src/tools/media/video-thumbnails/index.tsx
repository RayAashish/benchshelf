import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-thumbnails"
      accept={tool.accepts ?? []}
      step2Label="GRID PRESET"
      actionLabel="Create contact sheet"
      showGridControls
      defaultPreset="3x3"
      presets={[
        { value: "2x2", label: "2 x 2" },
        { value: "3x3", label: "3 x 3" },
        { value: "4x4", label: "4 x 4" },
      ]}
      outputExtension="png"
      outputSuffix="-thumbnails"
      buildRequestOverrides={(preset) => {
        const n = preset === "2x2" ? 2 : preset === "4x4" ? 4 : 3;
        return { columns: n, rows: n };
      }}
    />
  );
}

export const tool: Tool = {
  id: "video-thumbnails",
  name: "Video Thumbnails",
  category: "media",
  description: "Create a clean contact sheet grid of video preview thumbnails as one image.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["video contact sheet", "thumbnail grid", "movie preview sheet", "storyboard png"],
  guide: {
    whatItDoes: "Captures snapshots across the whole clip and tiles them into one PNG grid.",
    steps: [
      "Pick your video file.",
      "Open More options if you want a custom grid (default 3x3).",
      "Click Create contact sheet.",
    ],
    tips: ["A 3x3 or 4x4 grid gives an instant visual index of a long recording."],
    goodToKnow: "Automatically scales frame sampling to the length of the clip.",
  },
  component: ToolView,
};
