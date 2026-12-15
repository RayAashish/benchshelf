import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui/ImageConvertView";

function View() {
  return (
    <ImageConvertView
      title="JPG To WebP"
      description="Convert JPG photos into smaller modern WebP files without leaving your computer."
      accept={[".jpg", ".jpeg"]}
      fixedTargetFormat="webp"
      actionLabel="Convert to WebP"
    />
  );
}

export const tool: Tool = {
  id: "jpg-to-webp",
  name: "JPG To WebP",
  category: "images",
  description: "Convert JPG photos into smaller modern WebP files without leaving your computer.",
  status: "ready",
  accepts: [".jpg", ".jpeg"],
  keywords: ["jpg to webp", "jpeg to webp", "webp convert", "smaller web image"],
  guide: {
    whatItDoes:
      "Re-encodes standard JPG photos into modern WebP images that typically save 20-35% in file size.",
    steps: [
      "Drop a JPG photo into the box.",
      "Pick Smallest, Balanced, or Best quality.",
      "Click Convert to WebP, check the before/after preview, and save.",
    ],
    tips: ["Balanced quality preserves clear photo detail while shrinking file size for websites."],
    goodToKnow: "Your original JPG remains untouched on your computer.",
  },
  component: View,
};

export default tool;
