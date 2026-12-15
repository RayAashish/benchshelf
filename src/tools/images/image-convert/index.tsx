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
  guide: {
    whatItDoes: "Converts photos smoothly between JPG, PNG, and WebP formats.",
    steps: [
      "Drop your image in step 1.",
      "Choose JPG, PNG, or WebP in step 2.",
      "Press Convert and check the Before/After preview before saving.",
    ],
    tips: [
      "Open More options to pick a background colour when converting transparent PNGs to JPG.",
    ],
    goodToKnow: "All image decoding and encoding runs locally via Rust.",
  },

  component: ImageConvertToolView,
};

export default tool;
