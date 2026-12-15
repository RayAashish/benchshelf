import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Sharpen Image"
      description="Crisp up slightly soft photos and bring out fine edges."
      stepLabel="SHARPNESS"
      buttonLabel="Sharpen image"
      outputSuffix="-sharpened"

      controls={[
        {
          id: "amount",
          label: "Sharpen strength",
          type: "range",
          min: 0.2,
          max: 2.5,
          step: 0.1,
          defaultValue: 1,
        },
      ]}
      buildSpec={(v) => ({ kind: "sharpen", amount: Number(v.amount ?? 1) })}
    />
  );
}

export const tool: Tool = {
  id: "sharpen-image",
  name: "Sharpen Image",
  category: "images",
  description: "Crisp up slightly soft photos and bring out fine edges.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["sharpen", "crisp", "clarity", "focus", "detail", "unblur"],
  guide: {
    whatItDoes:
      "Enhances local edge contrast so soft scans, text shots, and resized photos look crisper.",
    steps: [
      "Drop a slightly soft photo or document image.",
      "Set the sharpen strength between 0.2 (subtle) and 2.5 (strong).",
      "Click Sharpen image and compare before and after.",
    ],
    tips: [
      "Keep strength near 0.6–1.2 for portraits to avoid halos.",
      "Higher settings help make small screenshot text easier to read.",
    ],
    goodToKnow: "Over-sharpening noisy low-light photos can amplify grain; preview before saving.",
  },
  component: View,
};

export default tool;
