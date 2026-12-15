import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui/ImageConvertView";

function View() {
  return (
    <ImageConvertView
      title="BMP To PNG"
      description="Convert uncompressed Windows BMP bitmaps into crisp, compact PNG images."
      accept={[".bmp"]}
      fixedTargetFormat="png"
      actionLabel="Convert to PNG"
    />
  );
}

export const tool: Tool = {
  id: "bmp-to-png",
  name: "BMP To PNG",
  category: "images",
  description: "Convert uncompressed Windows BMP bitmaps into crisp, compact PNG images.",
  status: "ready",
  accepts: [".bmp"],
  keywords: ["bmp to png", "bitmap to png", "compress bmp", "convert bmp"],
  guide: {
    whatItDoes:
      "Re-encodes bulky raw BMP bitmaps into lossless compressed PNG files without losing a single pixel.",
    steps: [
      "Drop a `.bmp` file from your computer.",
      "Pick your preferred preset.",
      "Click Convert to PNG and save a much smaller lossless file.",
    ],
    tips: [
      "Converting raw BMP screenshots to PNG commonly cuts file size by 70-90% with zero quality loss.",
    ],
    goodToKnow: "Works completely offline using Rust's image decoder or browser canvas.",
  },
  component: View,
};

export default tool;
