import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui";

function WebpToJpgView() {
  return (
    <ImageConvertView
      title={tool.name}
      description={tool.description}
      accept={tool.accepts ?? []}
      fixedTargetFormat="jpg"
      allowBackgroundChoice
      actionLabel="Convert to JPG"
    />
  );
}

export const tool: Tool = {
  id: "webp-to-jpg",
  name: "WebP to JPG",
  category: "images",
  description: "Convert a WebP image into a widely compatible JPG photo.",
  status: "ready",
  accepts: [".webp"],
  keywords: ["webp", "jpg", "jpeg", "convert", "image"],
  component: WebpToJpgView,
};

export default tool;
