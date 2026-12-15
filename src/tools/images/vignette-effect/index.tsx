import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Vignette Effect"
      description="Darken outer corners gently to focus eyes on the centre of a photo."
      stepLabel="VIGNETTE"
      buttonLabel="Apply vignette"
      outputSuffix="-vignette"

      controls={[
        {
          id: "strength",
          label: "Corner darkening",
          type: "range",
          min: 0.1,
          max: 1,
          step: 0.05,
          defaultValue: 0.6,
        },
        {
          id: "radius",
          label: "Clear centre size",
          type: "range",
          min: 0.2,
          max: 0.9,
          step: 0.05,
          defaultValue: 0.45,
        },
      ]}
      buildSpec={(v) => ({
        kind: "vignette",
        strength: Number(v.strength ?? 0.6),
        radius: Number(v.radius ?? 0.45),
      })}
    />
  );
}

export const tool: Tool = {
  id: "vignette-effect",
  name: "Vignette Effect",
  category: "images",
  description: "Darken outer corners gently to focus eyes on the centre of a photo.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["vignette", "dark corners", "focus center", "spotlight", "edge fade"],
  guide: {
    whatItDoes:
      "Gently dims the edges and corners of your frame along a smooth radial curve so subjects in the middle stand out.",
    steps: [
      "Choose a portrait or product photo.",
      "Adjust Corner darkening and Clear centre size.",
      "Click Apply vignette and save.",
    ],
    tips: ["Keep strength near 0.35–0.55 for natural portrait framing."],
    goodToKnow: "Runs directly on pixel luminance; works with any aspect ratio.",
  },
  component: View,
};

export default tool;
