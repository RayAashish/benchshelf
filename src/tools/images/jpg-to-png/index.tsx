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
  guide: {
    whatItDoes: "Converts JPG / JPEG photos cleanly into lossless PNG images.",
    steps: [
      "Drop your .jpg or .jpeg photo in step 1.",
      "Pick your quality/compression setting.",
      "Press Convert to PNG and save.",
    ],
    tips: ["Use PNG when a portal specifically requires lossless graphics or further editing."],
    goodToKnow: "Original JPG remains untouched.",
  },

  component: JpgToPngView,
};

export default tool;
