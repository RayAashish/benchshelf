import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui/ImageConvertView";

function View() {
  return (
    <ImageConvertView
      title="WebP To PNG"
      description="Turn downloaded WebP images into universal PNG files compatible with every app."
      accept={[".webp"]}
      fixedTargetFormat="png"
      actionLabel="Convert to PNG"
    />
  );
}

export const tool: Tool = {
  id: "webp-to-png",
  name: "WebP To PNG",
  category: "images",
  description: "Turn downloaded WebP images into universal PNG files compatible with every app.",
  status: "ready",
  accepts: [".webp"],
  keywords: ["webp to png", "open webp", "save webp as png", "transparent png"],
  guide: {
    whatItDoes:
      "Decodes any WebP image locally and saves it as a standard PNG with transparency intact.",
    steps: [
      "Drop your WebP image.",
      "Keep Balanced quality or change inside More options if desired.",
      "Click Convert to PNG and save.",
    ],
    tips: ["Ideal when an older app, Word document, or web form refuses `.webp` uploads."],
    goodToKnow:
      "Lossless PNG files are often larger than WebP because no visual detail is discarded.",
  },
  component: View,
};

export default tool;
