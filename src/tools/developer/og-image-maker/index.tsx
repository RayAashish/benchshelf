import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { buildOgImageSvg } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate 1200x630 card"
      inputLabel="HEADLINE"
      exampleInput="Benchshelf Local Tools"
      outputExt="svg"
      outputMime="image/svg+xml"
      paramFields={[
        {
          id: "subtitle",
          label: "Subtitle",
          type: "text",
          defaultValue: "Everything works on your computer.",
        },
        { id: "accent", label: "Accent HEX", type: "text", defaultValue: "#2F5BEA" },
      ]}
      run={({ input, params }) => {
        if (!input.trim()) throw new Error("Enter a headline title.");
        const svg = buildOgImageSvg(
          input,
          String(params.subtitle ?? ""),
          String(params.accent ?? "#2F5BEA")
        );
        return { output: svg, previewSvg: svg, summary: "Generated 1200x630 OG card SVG" };
      }}
    />
  );
}

export const tool: Tool = {
  id: "og-image-maker",
  name: "OG Image Maker",
  category: "developer",
  description: "Design clean 1200x630 Open Graph social share preview banners locally.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["og image maker", "open graph banner", "1200x630 share card"],
  guide: {
    whatItDoes:
      "Generates a clean 1200x630 vector SVG Open Graph card from your title, subtitle, and accent.",
    steps: [
      "Enter headline in input.",
      "Customize subtitle and hex color.",
      "Click Generate 1200x630 card.",
    ],
    tips: ["Use SVG -> PNG afterward if your site meta tag requires a raster PNG."],
    goodToKnow: "Works strictly offline cleanly.",
  },
  component: ToolView,
};
