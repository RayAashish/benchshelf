import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Posterize Image"
      description="Reduce smooth gradients into bold poster-style colour bands."
      stepLabel="COLOR LEVELS"
      buttonLabel="Posterize image"
      outputSuffix="-posterized"

      controls={[
        {
          id: "levels",
          label: "Levels per channel",
          type: "range",
          min: 2,
          max: 16,
          step: 1,
          defaultValue: 5,
        },
      ]}
      buildSpec={(v) => ({ kind: "posterize", levels: Number(v.levels ?? 5) })}
    />
  );
}

export const tool: Tool = {
  id: "posterize-image",
  name: "Posterize Image",
  category: "images",
  description: "Reduce smooth gradients into bold poster-style colour bands.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["posterize", "poster", "bands", "flat colors", "screenprint"],
  guide: {
    whatItDoes:
      "Snaps smooth gradients down to a chosen number of distinct shades per colour channel for a crisp screen-print look.",
    steps: [
      "Choose a photo or illustration.",
      "Pick between 2 (bold pop-art) and 16 (subtle banding) colour levels.",
      "Click Posterize image and save the output.",
    ],
    tips: ["Try 3 to 5 levels on portraits or landscapes for bold poster graphics."],
    goodToKnow:
      "PNG export keeps crisp edges without JPEG compression artifacts around colour bands.",
  },
  component: View,
};

export default tool;
