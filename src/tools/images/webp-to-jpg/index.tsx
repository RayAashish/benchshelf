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
  guide: {
    whatItDoes:
      "Converts modern WebP images into universal JPG photos that open in any app or portal.",
    steps: [
      "Drop your .webp image in step 1.",
      "Pick quality preset in step 2.",
      "Press Convert to JPG and save.",
    ],
    tips: [
      "Handy whenever a web-downloaded .webp picture needs to work inside Word or form uploads.",
    ],
    goodToKnow: "Runs offline on your Mac without image-converter websites.",
  },

  component: WebpToJpgView,
};

export default tool;
