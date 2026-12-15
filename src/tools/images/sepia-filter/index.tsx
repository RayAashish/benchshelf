import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Sepia Filter"
      description="Give any photo a warm, vintage darkroom sepia tone."
      stepLabel="SEPIA TONE"
      buttonLabel="Apply sepia filter"
      outputSuffix="-sepia"

      controls={[
        {
          id: "strength",
          label: "Sepia warmth",
          type: "range",
          min: 0.1,
          max: 1,
          step: 0.05,
          defaultValue: 0.85,
        },
      ]}
      buildSpec={(v) => ({ kind: "sepia", strength: Number(v.strength ?? 0.85) })}
    />
  );
}

export const tool: Tool = {
  id: "sepia-filter",
  name: "Sepia Filter",
  category: "images",
  description: "Give any photo a warm, vintage darkroom sepia tone.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["sepia", "vintage", "retro", "warm", "antique", "brown"],
  guide: {
    whatItDoes:
      "Blends warm amber-brown darkroom sepia tones into your photo with an adjustable strength slider.",
    steps: [
      "Select a photo to warm up.",
      "Slide Sepia warmth from subtle fade (0.3) to full classic sepia (1.0).",
      "Click Apply sepia filter and save.",
    ],
    tips: ["Combine around 0.6–0.85 for a faded film look that keeps slight original colour."],
    goodToKnow: "Alpha transparency is preserved when exporting to PNG or WebP.",
  },
  component: View,
};

export default tool;
