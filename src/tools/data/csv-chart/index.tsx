import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { buildCsvChartSvg } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Build chart"
      inputLabel="CSV DATA"
      exampleInput={"Month,Revenue\nJan,120\nFeb,185\nMar,240\nApr,210"}
      accept={tool.accepts ?? []}
      outputExt="svg"
      outputMime="image/svg+xml"
      defaultPreset="bar"
      presets={[
        { value: "bar", label: "Bar chart" },
        { value: "line", label: "Line chart" },
      ]}
      run={({ input, preset }) => {
        const svg = buildCsvChartSvg(input, preset === "line" ? "line" : "bar");
        return {
          output: svg,
          previewSvg: svg,
          summary: "Chart ready",
          detail: "Downloadable vector SVG",
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-chart",
  name: "CSV Chart",
  category: "data",
  description: "Turn numeric CSV columns into a clean bar or line SVG chart on your computer.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv chart", "plot csv", "bar graph from csv", "line chart offline"],
  guide: {
    whatItDoes: "Plots numeric values from your CSV into a downloadable vector SVG chart.",
    steps: [
      "Paste CSV or load a file.",
      "Pick Bar or Line chart.",
      "Click Build chart to preview and save SVG.",
    ],
    tips: ["Keep the first column short labels (dates or names) and another column numeric."],
    goodToKnow: "Charts render up to 20 data rows per graphic so labels stay legible.",
  },
  component: ToolView,
};
