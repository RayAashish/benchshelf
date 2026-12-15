import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Image Effects"
      description="Stack soft blur, corner vignette, contrast, and saturation into a stylized finish."
      stepLabel="EFFECT MIX"
      buttonLabel="Apply effects"
      outputSuffix="-effect"

      controls={[
        {
          id: "contrast",
          label: "Contrast",
          type: "range",
          min: 0.5,
          max: 2,
          step: 0.05,
          defaultValue: 1.15,
        },
        {
          id: "saturation",
          label: "Saturation",
          type: "range",
          min: 0,
          max: 2,
          step: 0.05,
          defaultValue: 1.1,
        },
        {
          id: "vignette",
          label: "Vignette darkness",
          type: "range",
          min: 0,
          max: 1,
          step: 0.05,
          defaultValue: 0.35,
        },
        {
          id: "blur",
          label: "Dreamy blur",
          type: "range",
          min: 0,
          max: 8,
          step: 1,
          unit: "px",
          defaultValue: 0,
        },
      ]}
      buildSpec={(v) => ({
        kind: "multi",
        contrast: Number(v.contrast ?? 1.15),
        saturation: Number(v.saturation ?? 1.1),
        vignette: Number(v.vignette ?? 0.35),
        blur: Number(v.blur ?? 0),
      })}
    />
  );
}

export const tool: Tool = {
  id: "image-effects",
  name: "Image Effects",
  category: "images",
  description: "Stack soft blur, corner vignette, contrast, and saturation into a stylized finish.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["effects", "cinematic", "vignette blur", "photo style", "look"],
  guide: {
    whatItDoes:
      "Applies a combined contrast curve, saturation boost, optional radial vignette, and soft blur in a single pass.",
    steps: [
      "Drop or choose a photo.",
      "Fine-tune Contrast, Saturation, Vignette, and optional Dreamy blur.",
      "Click Apply effects and compare before/after before saving.",
    ],
    tips: [
      "Slight contrast (1.15) + gentle vignette (0.3) makes ordinary product photos look crisp.",
    ],
    goodToKnow: "Every adjustment runs locally in memory without changing your original image.",
  },
  component: View,
};

export default tool;
