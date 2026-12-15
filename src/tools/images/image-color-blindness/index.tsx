import type { Tool } from "../../../core/types";
import { ImageFilterView } from "../../../core/ui/ImageFilterView";

function View() {
  return (
    <ImageFilterView
      title="Image Color Blindness"
      description="Export a single image simulated through Protanopia, Deuteranopia, or Tritanopia vision."
      stepLabel="VISION TYPE"
      buttonLabel="Simulate and export"
      outputSuffix="-vision-sim"

      controls={[
        {
          id: "simulation",
          label: "Vision type to export",
          type: "select",
          defaultValue: "deuteranopia",
          options: [
            { value: "protanopia", label: "Protanopia (no red)" },
            { value: "deuteranopia", label: "Deuteranopia (no green)" },
            { value: "tritanopia", label: "Tritanopia (no blue)" },
            { value: "achromatopsia", label: "Achromatopsia (mono)" },
          ],
        },
      ]}
      buildSpec={(v) => ({
        kind: "color-blindness",
        simulation:
          (v.simulation as "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia") ??
          "deuteranopia",
      })}
    />
  );
}

export const tool: Tool = {
  id: "image-color-blindness",
  name: "Image Color Blindness",
  category: "images",
  description:
    "Export a single image simulated through Protanopia, Deuteranopia, or Tritanopia vision.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: [
    "color blindness",
    "accessibility",
    "protanopia",
    "deuteranopia",
    "tritanopia",
    "achromatopsia",
  ],
  guide: {
    whatItDoes:
      "Transforms RGB colours with a clinical color-deficiency simulation matrix and exports that specific view for design reviews.",
    steps: [
      "Drop a UI screenshot, chart, or poster.",
      "Pick the colour vision deficiency you want to simulate.",
      "Click Simulate and export to download the test image.",
    ],
    tips: ["Check red/green status badges and line graphs with Protanopia and Deuteranopia."],
    goodToKnow:
      "Want all four views side by side on one comparison sheet? Open Color Blindness Simulator.",
  },
  component: View,
};

export default tool;
