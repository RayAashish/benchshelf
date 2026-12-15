import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui/ImageConvertView";

function View() {
  return (
    <ImageConvertView
      title="GIF To PNG"
      description="Convert a static GIF icon or first frame of a GIF into a crisp PNG image."
      accept={[".gif"]}
      fixedTargetFormat="png"
      actionLabel="Convert to PNG"
    />
  );
}

export const tool: Tool = {
  id: "gif-to-png",
  name: "GIF To PNG",
  category: "images",
  description: "Convert a static GIF icon or first frame of a GIF into a crisp PNG image.",
  status: "ready",
  accepts: [".gif"],
  keywords: ["gif to png", "convert gif", "static gif frame", "transparent png"],
  guide: {
    whatItDoes: "Reads a GIF file and saves a clean full-colour PNG copy.",
    steps: ["Drop a `.gif` file.", "Click Convert to PNG.", "Save the output PNG file."],
    tips: ["Need every individual frame of an animated GIF instead? Try GIF Frames."],
    goodToKnow: "Outputs a single static PNG rather than an animation.",
  },
  component: View,
};

export default tool;
