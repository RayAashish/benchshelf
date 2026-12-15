import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate standard deviation"
      inputLabel="NUMBERS"
      exampleInput="10 12 23 23 16 23 21 16"
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        const res = computeStatistics(input, 50);
        return {
          output: res.summary,
          summary: `Sample SD: ${res.sampleStdDev.toFixed(4)} | Pop SD: ${res.popStdDev.toFixed(4)}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "standard-deviation",
  name: "Standard Deviation Calculator",
  category: "data",
  description: "Compute population and sample standard deviation, mean, median, and variance.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["standard deviation", "sample variance", "stddev calculator", "mean median"],
  guide: {
    whatItDoes:
      "Calculates both sample (N-1) and population (N) standard deviation from raw numbers.",
    steps: ["Paste numeric values.", "Click Calculate standard deviation."],
    tips: ["Comma, space, semicolon, and newline separators all work together."],
    goodToKnow: "Also includes count, sum, mean, median, and range.",
  },
  component: ToolView,
};
