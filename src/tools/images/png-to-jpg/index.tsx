import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui";

function PngToJpgView() {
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
  id: "png-to-jpg",
  name: "PNG to JPG",
  category: "images",
  description: "Convert a PNG image into a smaller JPG photo.",
  status: "ready",
  accepts: [".png"],
  keywords: ["png", "jpg", "jpeg", "convert", "smaller", "image"],
  component: PngToJpgView,
};

export default tool;
