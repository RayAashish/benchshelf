import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Invert Image"
      description="Flip every colour to its negative opposite locally."
      stepLabel="NEGATIVE"
      buttonLabel="Invert colours"
      outputSuffix="-inverted"

      controls={[]}
      buildSpec={() => ({ kind: "invert" })}
    />
  );
}

export const tool: Tool = {
  id: "invert-image",
  name: "Invert Image",
  category: "images",
  description: "Flip every colour to its negative opposite locally.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["invert", "negative", "film negative", "reverse colors"],
  guide: {
    whatItDoes:
      "Subtracted-colour inversion swaps black to white and each colour to its exact RGB opposite.",
    steps: [
      "Drop or choose any image or scanned film negative.",
      "Click Invert colours to flip every pixel immediately.",
      "Inspect the result and click Save.",
    ],
    tips: ["Helpful for inverting dark-on-light logos or quickly viewing colour film negatives."],
    goodToKnow: "Transparency (alpha channel) stays untouched while RGB channels invert.",
  },
  component: View,
};

export default tool;
