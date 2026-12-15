import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Grayscale Image"
      description="Turn any colour photo into classic black-and-white tones."
      stepLabel="OPTIONS"
      buttonLabel="Convert to grayscale"
      outputSuffix="-grayscale"

      controls={[]}
      buildSpec={() => ({ kind: "grayscale" })}
    />
  );
}

export const tool: Tool = {
  id: "grayscale-image",
  name: "Grayscale Image",
  category: "images",
  description: "Turn any colour photo into classic black-and-white tones.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["grayscale", "black and white", "monochrome", "bw", "desaturate"],
  guide: {
    whatItDoes:
      "Removes colour using perceptual luminance weighting so black-and-white tones look balanced and natural.",
    steps: [
      "Drop or choose a colour image.",
      "Optionally open More options to pick PNG, JPG, or WebP output.",
      "Click Convert to grayscale and save your copy.",
    ],
    tips: [
      "Great for reducing visual distraction on printable forms and handouts.",
      "Choose JPG for smaller photos or PNG for crisp diagrams.",
    ],
    goodToKnow: "Your colour original stays untouched on disk.",
  },
  component: View,
};

export default tool;
