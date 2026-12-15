import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Solarize Image"
      description="Invert only highlights above a brightness threshold for Sabattier film effects."
      stepLabel="SOLARIZE THRESHOLD"
      buttonLabel="Apply solarize"
      outputSuffix="-solarized"

      controls={[
        {
          id: "threshold",
          label: "Brightness threshold",
          type: "range",
          min: 32,
          max: 224,
          step: 4,
          defaultValue: 128,
        },
      ]}
      buildSpec={(v) => ({ kind: "solarize", threshold: Number(v.threshold ?? 128) })}
    />
  );
}

export const tool: Tool = {
  id: "solarize-image",
  name: "Solarize Image",
  category: "images",
  description: "Invert only highlights above a brightness threshold for Sabattier film effects.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["solarize", "sabattier", "darkroom", "surreal", "highlight invert"],
  guide: {
    whatItDoes:
      "Leaves darker tones untouched while flipping tones brighter than your threshold, mimicking darkroom flash exposure.",
    steps: [
      "Drop a high-contrast photo.",
      "Adjust Brightness threshold to decide where highlights begin inverting.",
      "Click Apply solarize and save.",
    ],
    tips: ["Lower threshold values affect midtones too for dramatic neon-like edges."],
    goodToKnow: "Runs completely on your CPU in memory.",
  },
  component: View,
};

export default tool;
