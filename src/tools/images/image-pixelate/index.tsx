import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Image Pixelate"
      description="Pixelate an entire photo or mosaic-blur details into blocky squares."
      stepLabel="BLOCK SIZE"
      buttonLabel="Pixelate image"
      outputSuffix="-pixelated"

      controls={[
        {
          id: "blockSize",
          label: "Square block size",
          type: "range",
          min: 4,
          max: 64,
          step: 2,
          unit: "px",
          defaultValue: 14,
        },
      ]}
      buildSpec={(v) => ({ kind: "pixelate", blockSize: Number(v.blockSize ?? 14) })}
    />
  );
}

export const tool: Tool = {
  id: "image-pixelate",
  name: "Image Pixelate",
  category: "images",
  description: "Pixelate an entire photo or mosaic-blur details into blocky squares.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["pixelate", "mosaic", "censor", "blocks", "8bit"],
  guide: {
    whatItDoes:
      "Averages pixels inside square tiles across the image for mosaic or retro stylization.",
    steps: [
      "Select an image from your computer.",
      "Slide Square block size up for chunkier mosaic tiles.",
      "Click Pixelate image and save.",
    ],
    tips: ["For redacting only a license plate or name in part of an image, try Image Redact."],
    goodToKnow: "Each block averages its original pixel colours cleanly.",
  },
  component: View,
};

export default tool;
