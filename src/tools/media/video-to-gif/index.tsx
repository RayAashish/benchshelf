import type { Tool } from "../../../core/types";
import { MediaProcessView } from "../../../core/ui";

function ToolView() {
  return (
    <MediaProcessView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      operation="video-to-gif"
      accept={tool.accepts ?? []}
      step2Label="GIF SIZE & CLIP"
      actionLabel="Convert to GIF"
      showTimeWindow
      showGifControls
      defaultStartTime="00:00"
      defaultEndTime="00:04"
      defaultPreset="480"
      presets={[
        { value: "320", label: "Compact (320px)" },
        { value: "480", label: "Balanced (480px)" },
        { value: "640", label: "Crisp (640px)" },
      ]}
      outputExtension="gif"
      outputSuffix="-clip"
      buildRequestOverrides={(preset, _f, st) => ({
        width: Number(preset) || 480,
        fps: st.fps,
      })}
    />
  );
}

export const tool: Tool = {
  id: "video-to-gif",
  name: "Video to GIF",
  category: "media",
  description: "Turn a short video clip into a smooth looping animated GIF offline.",
  status: "ready",
  tier: "v2",
  accepts: [".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"],
  keywords: ["mp4 to gif", "video to animated gif", "make gif from clip", "mov to gif"],
  guide: {
    whatItDoes:
      "Generates a custom color palette from your clip and saves an animated looping GIF.",
    steps: [
      "Drop a short video clip.",
      "Pick width preset (320px, 480px, or 640px) and optional Start/End times.",
      "Click Convert to GIF.",
    ],
    tips: [
      "Keep clips short (3-8 seconds) and width around 480px for smooth, reasonably sized GIFs.",
    ],
    goodToKnow: "Uses a two-stage palettegen + paletteuse pipeline for sharper gradients.",
  },
  component: ToolView,
};
