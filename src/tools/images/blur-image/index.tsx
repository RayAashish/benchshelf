import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Blur Image"
      description="Soften a photo or blur sensitive backgrounds smoothly on your computer."
      stepLabel="BLUR STRENGTH"
      buttonLabel="Blur image"
      outputSuffix="-blurred"

      controls={[
        {
          id: "radius",
          label: "Blur radius",
          type: "range",
          min: 1,
          max: 16,
          step: 1,
          unit: "px",
          defaultValue: 4,
        },
      ]}
      buildSpec={(v) => ({ kind: "blur", radius: Number(v.radius ?? 4) })}
    />
  );
}

export const tool: Tool = {
  id: "blur-image",
  name: "Blur Image",
  category: "images",
  description: "Soften a photo or blur sensitive backgrounds smoothly on your computer.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["blur", "soften", "gaussian", "smooth", "censor", "background"],
  guide: {
    whatItDoes:
      "Applies a smooth box/gaussian-style blur across your entire photo to soften textures or obscure details.",
    steps: [
      "Drop or choose a photo from your computer.",
      "Pick a blur radius using the slider (higher numbers create a stronger blur).",
      "Click Blur image, inspect the before/after preview, and save.",
    ],
    tips: [
      "Use a gentle 2–4px blur to soften noisy backgrounds.",
      "Use 10–16px when preparing dreamy backdrops for text cards.",
    ],
    goodToKnow:
      "Your original file is untouched; blur runs purely on pixels in memory with zero uploads.",
  },
  component: View,
};

export default tool;
