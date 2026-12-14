import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui";

function ImageConvertToolView() {
  return (
    <ImageConvertView
      title={tool.name}
      description={tool.description}
      accept={tool.accepts ?? []}
      defaultTargetFormat="png"
      allowBackgroundChoice
      actionLabel="Convert"
    />
  );
}

export const tool: Tool = {
  id: "image-convert",
  name: "Convert image",
  category: "images",
  description: "Switch an image between JPG, PNG, and WebP formats.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif"],
  keywords: ["convert", "image", "format", "jpg", "png", "webp"],
  component: ImageConvertToolView,
};

export default tool;
