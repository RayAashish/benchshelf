import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { buildCodeCardSvg } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Render code card"
      inputLabel="SOURCE CODE"
      exampleInput={"export function greet(name: string) {\n  return `Hello from ${name}`;\n}"}
      outputExt="svg"
      outputMime="image/svg+xml"
      paramFields={[{ id: "title", label: "Window label", type: "text", defaultValue: "greet.ts" }]}
      run={({ input, params }) => {
        if (!input.trim()) throw new Error("Paste some code first.");
        const svg = buildCodeCardSvg(input, String(params.title || "snippet.ts"));
        return { output: svg, previewSvg: svg, summary: "Rendered code snippet graphic" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "code-to-image",
  name: "Code To Image",
  category: "developer",
  description: "Turn source code snippets into crisp macOS window SVG graphics for slides or docs.",
  status: "ready",
  tier: "v2",
  accepts: [".txt", ".json", ".js", ".ts", ".css", ".html", ".xml", ".yaml", ".sql"],
  keywords: ["code screenshot", "carbon alternative offline", "code snippet card svg"],
  guide: {
    whatItDoes: "Renders source code inside a framed dark macOS window card as downloadable SVG.",
    steps: ["Paste code.", "Enter an optional filename label.", "Click Render code card."],
    tips: ["Save crisp SVG graphics for keynote slides or README docs."],
    goodToKnow: "Zero remote fonts or tracking.",
  },
  component: ToolView,
};
