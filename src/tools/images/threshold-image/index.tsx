import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Threshold Image"
      description="Convert images cleanly into pure stark black and pure white pixels."
      stepLabel="CUTOFF"
      buttonLabel="Apply threshold"
      outputSuffix="-threshold"

      controls={[
        {
          id: "threshold",
          label: "Brightness cutoff",
          type: "range",
          min: 16,
          max: 240,
          step: 4,
          defaultValue: 128,
        },
      ]}
      buildSpec={(v) => ({ kind: "threshold", threshold: Number(v.threshold ?? 128) })}
    />
  );
}

export const tool: Tool = {
  id: "threshold-image",
  name: "Threshold Image",
  category: "images",
  description: "Convert images cleanly into pure stark black and pure white pixels.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["threshold", "binary", "black white", "stencil", "stamp", "high contrast"],
  guide: {
    whatItDoes:
      "Maps every pixel lighter than the cutoff to pure white and every darker pixel to pure black.",
    steps: [
      "Load a sketch, stamp, document photo, or portrait.",
      "Set the Brightness cutoff to keep more black lines (higher) or less (lower).",
      "Click Apply threshold and save as PNG for razor-sharp edges.",
    ],
    tips: ["Great for cleaning inked drawings or creating cutting stencils."],
    goodToKnow: "PNG format prevents fuzzy gray compression fringes on pure B&W output.",
  },
  component: View,
};

export default tool;
