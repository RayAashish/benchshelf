import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { computeStatistics } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Calculate percentile"
      inputLabel="NUMBERS LIST"
      exampleInput="12, 18, 22, 24, 31, 45, 62, 88, 95, 140"
      accept={tool.accepts ?? []}
      outputExt="txt"
      paramFields={[{ id: "pct", label: "Percentile (0-100)", type: "number", defaultValue: 95 }]}
      run={({ input, params }) => {
        const res = computeStatistics(input, Number(params.pct ?? 95));
        return {
          output: res.summary,
          summary: `P${params.pct ?? 95} = ${res.percentileValue.toFixed(2)}`,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "percentile-calculator",
  name: "Percentile Calculator",
  category: "data",
  description: "Calculate P50, P90, P95, P99, or any custom percentile from a list of numbers.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".md", ".csv", ".log"],
  keywords: ["percentile calculator", "p95", "p99", "quartiles statistics"],
  guide: {
    whatItDoes:
      "Computes linearly interpolated percentiles plus full summary statistics from numbers.",
    steps: [
      "Paste numbers separated by commas, spaces, or lines.",
      "Set your target percentile (0-100).",
      "Click Calculate percentile.",
    ],
    tips: ["P95 and P99 help analyze response latencies calmly offline."],
    goodToKnow: "Uses standard C=1 linear interpolation between sorted rank values.",
  },
  component: ToolView,
};
