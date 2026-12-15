import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate grid"
      inputLabel="CONTAINER WIDTH (PX)"
      exampleInput="1200"
      paramFields={[
        { id: "cols", label: "Columns", type: "number", defaultValue: 12 },
        { id: "gap", label: "Gap (px)", type: "number", defaultValue: 24 },
      ]}
      run={({ input, params }) => {
        const w = Number(input.trim());
        const cols = Math.max(1, Math.round(Number(params.cols ?? 12)));
        const gap = Math.max(0, Number(params.gap ?? 24));
        if (!Number.isFinite(w) || w <= 0) throw new Error("Enter a positive container width.");
        const colW = (w - gap * (cols - 1)) / cols;
        const scale = [1, 2, 3, 4, 6, 8, 12].map((m) => `${m * 8}px`).join(", ");
        return {
          output: `Column width: ${colW.toFixed(2)}px\nGap: ${gap}px\nCSS: grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: ${gap}px;\n8px spacing tokens: ${scale}`,
          summary: `${cols} columns × ${colW.toFixed(1)}px`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "grid-calculator",
  name: "8px Grid Calculator",
  category: "developer",
  description: "Generate harmonious 8px UI spacing scales and responsive CSS column widths.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["8px grid calculator", "design spacing scale", "column width calculator"],
  guide: {
    whatItDoes: "Computes column widths inside a container plus an 8px spacing scale.",
    steps: [
      "Enter container width in px (e.g. 1200).",
      "Set column count and gap.",
      "Click Calculate grid.",
    ],
    tips: ["Multiples of 4px and 8px keep UI alignments crisp."],
    goodToKnow: "Reports exact CSS grid-template-columns rule.",
  },
  component: ToolView,
};
