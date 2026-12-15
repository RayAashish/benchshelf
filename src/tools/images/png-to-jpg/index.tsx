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
  guide: {
    whatItDoes:
      "Converts PNG images into smaller JPG files with a clean white or custom background.",
    steps: [
      "Drop your .png file in step 1.",
      "Choose Smallest, Balanced, or Best quality.",
      "Optionally adjust transparent background fill under More options, then press Convert to JPG.",
    ],
    tips: ["Turning large PNG screenshots into Balanced JPGs often cuts file size by 70%+."],
    goodToKnow: "Original PNG stays safe and unchanged.",
  },

  component: PngToJpgView,
};

export default tool;
