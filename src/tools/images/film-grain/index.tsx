import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Film Grain"
      description="Add subtle deterministic analog film texture to smooth digital shots."
      stepLabel="GRAIN INTENSITY"
      buttonLabel="Add film grain"
      outputSuffix="-grain"

      controls={[
        {
          id: "amount",
          label: "Grain amount",
          type: "range",
          min: 4,
          max: 80,
          step: 2,
          defaultValue: 28,
        },
      ]}
      buildSpec={(v) => ({ kind: "film-grain", amount: Number(v.amount ?? 28), seed: 1337 })}
    />
  );
}

export const tool: Tool = {
  id: "film-grain",
  name: "Film Grain",
  category: "images",
  description: "Add subtle deterministic analog film texture to smooth digital shots.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["grain", "film", "analog", "noise", "texture", "retro"],
  guide: {
    whatItDoes:
      "Adds finely tuned tonal grain across pixels so flat digital backgrounds feel like classic photographic film.",
    steps: [
      "Drop a photo you want to texture.",
      "Adjust Grain amount between fine (8–20) and heavy (40–80).",
      "Click Add film grain and save.",
    ],
    tips: ["Values between 15 and 30 add realistic warmth without hiding fine details."],
    goodToKnow:
      "Deterministic noise ensures repeating runs with the same image match consistently.",
  },
  component: View,
};

export default tool;
