import type { Tool } from "../../../core/types";
import { ImageConvertView } from "../../../core/ui/ImageConvertView";

function View() {
  return (
    <ImageConvertView
      title="PNG To WebP"
      description="Turn PNG graphics or transparent logos into compact WebP files."
      accept={[".png"]}
      fixedTargetFormat="webp"
      actionLabel="Convert to WebP"
    />
  );
}

export const tool: Tool = {
  id: "png-to-webp",
  name: "PNG To WebP",
  category: "images",
  description: "Turn PNG graphics or transparent logos into compact WebP files.",
  status: "ready",
  accepts: [".png"],
  keywords: ["png to webp", "webp alpha", "shrink png", "transparent webp"],
  guide: {
    whatItDoes:
      "Converts PNG screenshots, charts, or transparent icons into much lighter WebP files.",
    steps: [
      "Choose or drop a PNG file.",
      "Choose a quality preset under step 2.",
      "Click Convert to WebP and save your result.",
    ],
    tips: ["Use Best quality if your PNG contains thin interface text or crisp UI borders."],
    goodToKnow: "WebP supports smooth alpha transparency cleanly in modern browsers.",
  },
  component: View,
};

export default tool;
