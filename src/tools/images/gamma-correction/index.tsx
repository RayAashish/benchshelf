import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Gamma Correction"
      description="Brighten shadows or deepen midtones accurately without blowing out whites."
      stepLabel="GAMMA CURVE"
      buttonLabel="Adjust gamma"
      outputSuffix="-gamma"

      controls={[
        {
          id: "gamma",
          label: "Gamma value",
          type: "range",
          min: 0.3,
          max: 3,
          step: 0.1,
          defaultValue: 1.4,
        },
      ]}
      buildSpec={(v) => ({ kind: "gamma", gamma: Number(v.gamma ?? 1.4) })}
    />
  );
}

export const tool: Tool = {
  id: "gamma-correction",
  name: "Gamma Correction",
  category: "images",
  description: "Brighten shadows or deepen midtones accurately without blowing out whites.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["gamma", "brightness", "midtones", "exposure", "shadows"],
  guide: {
    whatItDoes:
      "Lifts dark midtones above 1.0 (or deepens them below 1.0) while keeping pure black and white anchored.",
    steps: [
      "Drop an underexposed or washed-out image.",
      "Slide Gamma above 1.0 to brighten shadows or below 1.0 to deepen contrast.",
      "Click Adjust gamma and save.",
    ],
    tips: ["Gamma 1.2–1.5 gently rescues dimly lit indoor photos without clipping highlights."],
    goodToKnow: "Unlike linear brightness, gamma keeps pure white pixels from clipping cleanly.",
  },
  component: View,
};

export default tool;
