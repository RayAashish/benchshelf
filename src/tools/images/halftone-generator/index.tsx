import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Halftone Generator"
      description="Turn photos into classic comic-book and print halftone dots."
      stepLabel="DOT GRID"
      buttonLabel="Create halftone"
      outputSuffix="-halftone"

      controls={[
        {
          id: "dotSize",
          label: "Dot cell size",
          type: "range",
          min: 4,
          max: 24,
          step: 1,
          unit: "px",
          defaultValue: 8,
        },
      ]}
      buildSpec={(v) => ({ kind: "halftone", dotSize: Number(v.dotSize ?? 8) })}
    />
  );
}

export const tool: Tool = {
  id: "halftone-generator",
  name: "Halftone Generator",
  category: "images",
  description: "Turn photos into classic comic-book and print halftone dots.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["halftone", "dots", "comic print", "newspaper dots", "screen"],
  guide: {
    whatItDoes:
      "Samples brightness inside each grid square and draws proportionally sized ink dots on white like vintage newsprint.",
    steps: [
      "Drop a graphic or high-contrast portrait.",
      "Choose your grid cell spacing (smaller numbers capture finer detail).",
      "Click Create halftone and save.",
    ],
    tips: ["Choose PNG export in More options so halftone dot circles remain razor sharp."],
    goodToKnow: "High-contrast source photos produce the cleanest halftone patterns.",
  },
  component: View,
};

export default tool;
