import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Hue Shift"
      description="Rotate all colours cleanly around the colour wheel in degrees."
      stepLabel="HUE ROTATION"
      buttonLabel="Shift hue"
      outputSuffix="-hue"

      controls={[
        {
          id: "degrees",
          label: "Wheel rotation",
          type: "range",
          min: -180,
          max: 180,
          step: 5,
          unit: "°",
          defaultValue: 60,
        },
      ]}
      buildSpec={(v) => ({ kind: "hue-shift", degrees: Number(v.degrees ?? 60) })}
    />
  );
}

export const tool: Tool = {
  id: "hue-shift",
  name: "Hue Shift",
  category: "images",
  description: "Rotate all colours cleanly around the colour wheel in degrees.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["hue", "color wheel", "tint", "shift", "recolor"],
  guide: {
    whatItDoes:
      "Shifts colours around 360 degrees cleanly while keeping whites, grays, and blacks neutral.",
    steps: [
      "Pick an illustration, icon, or colorful photo.",
      "Slide Wheel rotation from -180° to +180°.",
      "Click Shift hue and save your updated palette.",
    ],
    tips: ["A 180° rotation creates complementary colour themes cleanly."],
    goodToKnow: "Zero-saturation grays and whites stay neutral during hue rotation.",
  },
  component: View,
};

export default tool;
