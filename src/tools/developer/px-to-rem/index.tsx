import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert px <-> rem"
      inputLabel="PIXEL VALUE (OR NUMBER)"
      exampleInput="24"
      paramFields={[{ id: "root", label: "Root font-size (px)", type: "number", defaultValue: 16 }]}
      run={({ input, params }) => {
        const v = Number(input.trim());
        const root = Number(params.root ?? 16);
        if (!Number.isFinite(v) || root <= 0) throw new Error("Enter a valid numeric pixel value.");
        const rem = (v / root).toFixed(4).replace(/\.?0+$/, "");
        const backPx = (v * root).toFixed(2).replace(/\.?0+$/, "");
        return {
          output: `${v}px = ${rem}rem\n${v}rem = ${backPx}px (at ${root}px root)`,
          summary: `${v}px = ${rem}rem`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "px-to-rem",
  name: "px ⇄ rem / em Converter",
  category: "developer",
  description: "Convert CSS pixel measurements into rem and em units for responsive typography.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["px to rem", "rem to px", "css unit converter"],
  guide: {
    whatItDoes: "Calculates exact rem/em equivalents given a root font size (default 16px).",
    steps: [
      "Enter pixel value (e.g. 24).",
      "Adjust root px if different from 16.",
      "Click Convert px/rem.",
    ],
    tips: ["Also computes px from rem in reverse automatically."],
    goodToKnow: "Supports responsive scaling cleanly.",
  },
  component: ToolView,
};
