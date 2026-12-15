import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Green Screen Remover"
      description="Key out green or blue backdrops cleanly into a transparent PNG."
      stepLabel="CHROMA KEY"
      buttonLabel="Remove key backdrop"
      outputSuffix="-keyed"
      forcePng
      controls={[
        { id: "keyHex", label: "Backdrop colour", type: "color", defaultValue: "#00D448" },
        {
          id: "tolerance",
          label: "Colour tolerance",
          type: "range",
          min: 15,
          max: 160,
          step: 5,
          defaultValue: 70,
        },
        {
          id: "feather",
          label: "Edge softness",
          type: "range",
          min: 0,
          max: 60,
          step: 2,
          defaultValue: 20,
        },
      ]}
      buildSpec={(v) => ({
        kind: "green-screen",
        keyHex: String(v.keyHex ?? "#00D448"),
        tolerance: Number(v.tolerance ?? 70),
        feather: Number(v.feather ?? 20),
      })}
    />
  );
}

export const tool: Tool = {
  id: "green-screen-remover",
  name: "Green Screen Remover",
  category: "images",
  description: "Key out green or blue backdrops cleanly into a transparent PNG.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["green screen", "chroma key", "remove green", "transparent png", "backdrop"],
  guide: {
    whatItDoes:
      "Replaces pixels matching your chosen chroma-key colour with smooth alpha transparency while feathering harsh edges.",
    steps: [
      "Choose a photo shot in front of a solid green or blue screen.",
      "Pick the backdrop colour if yours isn't pure green, then adjust tolerance and edge softness.",
      "Click Remove key backdrop to save a transparent PNG.",
    ],
    tips: [
      "Increase tolerance gradually if faint green shadows remain, or dial up edge softness to smooth hair silhouettes.",
    ],
    goodToKnow: "Automatically exports PNG so transparency is preserved.",
  },
  component: View,
};

export default tool;
