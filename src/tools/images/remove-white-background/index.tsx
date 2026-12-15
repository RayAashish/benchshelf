import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Remove White Background"
      description="Turn solid white paper or studio backgrounds into clean PNG transparency."
      stepLabel="WHITE CUTOUT"
      buttonLabel="Make background transparent"
      outputSuffix="-transparent"
      forcePng
      controls={[
        {
          id: "threshold",
          label: "White threshold",
          type: "range",
          min: 150,
          max: 252,
          step: 2,
          defaultValue: 230,
        },
        {
          id: "feather",
          label: "Edge feather",
          type: "range",
          min: 0,
          max: 60,
          step: 2,
          defaultValue: 18,
        },
      ]}
      buildSpec={(v) => ({
        kind: "remove-white",
        threshold: Number(v.threshold ?? 230),
        feather: Number(v.feather ?? 18),
      })}
    />
  );
}

export const tool: Tool = {
  id: "remove-white-background",
  name: "Remove White Background",
  category: "images",
  description: "Turn solid white paper or studio backgrounds into clean PNG transparency.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["white background", "transparent background", "logo cleanup", "cutout white"],
  guide: {
    whatItDoes:
      "Detects near-white neutral pixels and fades them seamlessly to transparent so logos and sketches float cleanly over any background.",
    steps: [
      "Drop a logo, scan, or white-background product image.",
      "Adjust White threshold (lower values strip slightly cream or off-white tones).",
      "Click Make background transparent and save the PNG.",
    ],
    tips: ["Raise Edge feather around 15–25 for anti-aliased logos with smooth curves."],
    goodToKnow:
      "White highlights inside subjects will also become transparent; use Remove Background AI for complex scenes.",
  },
  component: View,
};

export default tool;
