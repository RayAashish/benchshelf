import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Duotone Generator"
      description="Map shadows and highlights onto any two contrasting colours."
      stepLabel="TWO-TONE PALETTE"
      buttonLabel="Create duotone"
      outputSuffix="-duotone"

      controls={[
        { id: "shadowHex", label: "Shadow colour", type: "color", defaultValue: "#1B2A4A" },
        { id: "highlightHex", label: "Highlight colour", type: "color", defaultValue: "#F4B860" },
      ]}
      buildSpec={(v) => ({
        kind: "duotone",
        shadowHex: String(v.shadowHex ?? "#1B2A4A"),
        highlightHex: String(v.highlightHex ?? "#F4B860"),
      })}
    />
  );
}

export const tool: Tool = {
  id: "duotone-generator",
  name: "Duotone Generator",
  category: "images",
  description: "Map shadows and highlights onto any two contrasting colours.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["duotone", "two tone", "spotify style", "gradient map", "brand art"],
  guide: {
    whatItDoes:
      "Turns any portrait or background into striking two-tone artwork by blending from your shadow colour to highlight colour.",
    steps: [
      "Load a high-contrast portrait or landscape photo.",
      "Choose a dark shadow colour and a bright highlight colour.",
      "Click Create duotone and save.",
    ],
    tips: [
      "Pair deep navy or charcoal shadows with warm amber, coral, or mint highlights for bold legibility.",
    ],
    goodToKnow: "Transparent background areas stay transparent when saving as PNG.",
  },
  component: View,
};

export default tool;
