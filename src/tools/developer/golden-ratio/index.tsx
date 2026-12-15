import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate golden ratio"
      inputLabel="BASE NUMBER OR PIXELS"
      exampleInput="1000"
      run={({ input }) => {
        const n = Number(input.trim());
        if (!Number.isFinite(n) || n <= 0) throw new Error("Enter a positive base number.");
        const phi = 1.61803398875;
        return {
          output: `Split major (a): ${(n / phi).toFixed(2)}\nSplit minor (b): ${(n - n / phi).toFixed(2)}\nScaled up (×φ): ${(n * phi).toFixed(2)}`,
          summary: `a=${(n / phi).toFixed(2)} / b=${(n - n / phi).toFixed(2)}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "golden-ratio",
  name: "Golden Ratio Calculator",
  category: "developer",
  description: "Compute golden-ratio (1.618) modular scale sizes from any base pixel or width.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["golden ratio", "1.618 calculator", "phi modular scale"],
  guide: {
    whatItDoes:
      "Calculates major/minor phi (1.6180339) splits and progressive scale steps cleanly.",
    steps: ["Enter any base dimension or font size.", "Click Calculate golden ratio."],
    tips: ["Useful for balanced headings, hero cards, and typography ratios."],
    goodToKnow: "Offline phi calculation.",
  },
  component: ToolView,
};
