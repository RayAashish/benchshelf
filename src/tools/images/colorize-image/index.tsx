import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Colorize Image"
      description="Wash a monochrome or muted image in a single rich brand tint."
      stepLabel="TINT SETTINGS"
      buttonLabel="Colorize image"
      outputSuffix="-colorized"

      controls={[
        { id: "hex", label: "Tint colour", type: "color", defaultValue: "#2F5BEA" },
        {
          id: "strength",
          label: "Tint blend",
          type: "range",
          min: 0.1,
          max: 1,
          step: 0.05,
          defaultValue: 0.65,
        },
      ]}
      buildSpec={(v) => ({
        kind: "colorize",
        hex: String(v.hex ?? "#2F5BEA"),
        strength: Number(v.strength ?? 0.65),
      })}
    />
  );
}

export const tool: Tool = {
  id: "colorize-image",
  name: "Colorize Image",
  category: "images",
  description: "Wash a monochrome or muted image in a single rich brand tint.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["colorize", "tint", "monochrome tint", "brand color", "wash"],
  guide: {
    whatItDoes:
      "Converts tones to luminance shading and tints highlights toward your chosen colour while keeping deep shadows grounded.",
    steps: [
      "Choose a photo or greyscale illustration.",
      "Pick your target tint colour and blend intensity.",
      "Click Colorize image and save.",
    ],
    tips: ["Great for styling team headshots or hero photos to match brand palettes."],
    goodToKnow: "Set blend below 1.0 to retain hints of the photo's original tones.",
  },
  component: View,
};

export default tool;
