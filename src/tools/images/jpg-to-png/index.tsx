import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui";

function JpgToPngView() {
  return (
    <ImageConvertView
      title={tool.name}
      description={tool.description}
      accept={tool.accepts ?? []}
      fixedTargetFormat="png"
      actionLabel="Convert to PNG"
    />
  );
}

export const tool: Tool = {
  id: "jpg-to-png",
  name: "JPG to PNG",
  category: "images",
  description: "Convert a JPG photo into a lossless PNG image.",
  status: "ready",
  accepts: [".jpg", ".jpeg"],
  keywords: ["jpg", "jpeg", "png", "convert", "image"],
  component: JpgToPngView,
};

export default tool;
