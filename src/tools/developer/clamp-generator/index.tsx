import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate CSS clamp()"
      inputLabel="MIN FONT/SIZE (PX)"
      exampleInput="18"
      paramFields={[
        { id: "maxPx", label: "Max size (px)", type: "number", defaultValue: 36 },
        { id: "minVw", label: "Min viewport (px)", type: "number", defaultValue: 375 },
        { id: "maxVw", label: "Max viewport (px)", type: "number", defaultValue: 1280 },
      ]}
      run={({ input, params }) => {
        const minPx = Number(input.trim());
        const maxPx = Number(params.maxPx ?? 36);
        const minVw = Number(params.minVw ?? 375);
        const maxVw = Number(params.maxVw ?? 1280);
        if (!Number.isFinite(minPx) || maxVw <= minVw)
          throw new Error("Enter valid sizes and minVw < maxVw.");
        const slope = ((maxPx - minPx) / (maxVw - minVw)) * 100;
        const intercept = (minPx - (minVw * (maxPx - minPx)) / (maxVw - minVw)) / 16;
        const clamp = `clamp(${(minPx / 16).toFixed(3)}rem, ${intercept.toFixed(3)}rem + ${slope.toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
        return { output: `font-size: ${clamp};`, summary: clamp };
      }}
    />
  );
}

export const tool: Tool = {
  id: "clamp-generator",
  name: "CSS clamp() Generator",
  category: "developer",
  description:
    "Generate responsive fluid CSS clamp(min, preferred, max) rules between two viewports.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["css clamp generator", "fluid typography", "responsive clamp"],
  guide: {
    whatItDoes: "Calculates the exact viewport-interpolated vw slope for smooth fluid CSS sizes.",
    steps: [
      "Enter minimum size px in input.",
      "Set max size px and min/max viewport widths.",
      "Click Build clamp().",
    ],
    tips: ["Ideal for headings that scale smoothly from phone to desktop."],
    goodToKnow: "Uses standard root 16px = 1rem.",
  },
  component: ToolView,
};
