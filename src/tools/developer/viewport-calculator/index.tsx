import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate viewport units"
      inputLabel="PIXEL VALUE"
      exampleInput="120"
      paramFields={[
        { id: "vw", label: "Viewport width (px)", type: "number", defaultValue: 1440 },
        { id: "vh", label: "Viewport height (px)", type: "number", defaultValue: 900 },
      ]}
      run={({ input, params }) => {
        const px = Number(input.trim());
        const w = Number(params.vw ?? 1440);
        const h = Number(params.vh ?? 900);
        if (!Number.isFinite(px) || w <= 0 || h <= 0) throw new Error("Enter valid pixel values.");
        return {
          output: `Width: ${((px / w) * 100).toFixed(3)}vw\nHeight: ${((px / h) * 100).toFixed(3)}vh`,
          summary: `${((px / w) * 100).toFixed(2)}vw`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "viewport-calculator",
  name: "Viewport Unit Calculator",
  category: "developer",
  description: "Convert pixels to vw / vh percentages for common screen dimensions cleanly.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["vw vh calculator", "pixels to viewport units", "responsive units"],
  guide: {
    whatItDoes: "Calculates exact vw and vh equivalents for any pixel length.",
    steps: [
      "Enter pixel measurement.",
      "Set reference viewport width and height.",
      "Click Calculate vw/vh.",
    ],
    tips: ["Helpful for full-bleed hero spacing."],
    goodToKnow: "Defaults to 1440 x 900 laptop dimensions.",
  },
  component: ToolView,
};
