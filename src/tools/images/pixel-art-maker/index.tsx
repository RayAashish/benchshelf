import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Pixel Art Maker"
      description="Stylize photos into crisp retro game sprites with reduced colours."
      stepLabel="RETRO PIXELS"
      buttonLabel="Make pixel art"
      outputSuffix="-pixel-art"

      controls={[
        {
          id: "pixelSize",
          label: "Pixel grid size",
          type: "range",
          min: 4,
          max: 32,
          step: 2,
          unit: "px",
          defaultValue: 10,
        },
        {
          id: "paletteLevels",
          label: "Colour richness",
          type: "range",
          min: 2,
          max: 12,
          step: 1,
          defaultValue: 6,
        },
      ]}
      buildSpec={(v) => ({
        kind: "pixel-art",
        pixelSize: Number(v.pixelSize ?? 10),
        paletteLevels: Number(v.paletteLevels ?? 6),
      })}
    />
  );
}

export const tool: Tool = {
  id: "pixel-art-maker",
  name: "Pixel Art Maker",
  category: "images",
  description: "Stylize photos into crisp retro game sprites with reduced colours.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["pixel art", "8bit", "16bit", "retro sprite", "game art"],
  guide: {
    whatItDoes:
      "Combines crisp square pixel blocks with stepped retro palette quantization so photos read like classic console art.",
    steps: [
      "Choose a photo, mascot, or scene.",
      "Set Pixel grid size and Colour richness (fewer levels look more retro).",
      "Click Make pixel art and save as PNG.",
    ],
    tips: ["Try 4 palette levels and 10–14px squares on iconic objects or avatars."],
    goodToKnow: "PNG export keeps sharp pixel edges without blurry JPEG ringing.",
  },
  component: View,
};

export default tool;
