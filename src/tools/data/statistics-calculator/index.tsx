import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Compute statistics"
      inputLabel="NUMBERS"
      exampleInput="15, 22, 19, 34, 28, 22, 41, 18"
      accept={tool.accepts ?? []}
      outputExt="txt"
      run={({ input }) => {
        const res = computeStatistics(input, 95);
        return {
          output: res.summary,
          summary: `Mean ${res.mean.toFixed(2)} · Median ${res.median.toFixed(2)}`,
          stats: [
            { label: "Count", value: res.count },
            { label: "Mean", value: Number(res.mean.toFixed(2)) },
            { label: "Median", value: Number(res.median.toFixed(2)) },
            { label: "StdDev", value: Number(res.sampleStdDev.toFixed(2)) },
          ],
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "statistics-calculator",
  name: "Statistics Calculator",
  category: "data",
  description: "Get descriptive statistics including mean, median, sum, min, max, and P95.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["descriptive statistics", "mean median calculator", "summary stats"],
  guide: {
    whatItDoes: "Computes key descriptive metrics for any list of numeric measurements.",
    steps: ["Paste numbers or load a text file.", "Click Compute statistics."],
    tips: ["Click Try an example to inspect sample output immediately."],
    goodToKnow: "Ignores trailing blanks while rejecting non-numeric text clearly.",
  },
  component: ToolView,
};
