import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Generate smooth organic SVG shapes for hero sections and decorative backgrounds.",
  steps: [
    "Change the seed number until you like the silhouette.",
    "Adjust points and irregularity.",
    "Copy the SVG/CSS or save as a vector .svg file.",
  ],
  tips: [
    "Lower irregularity produces calmer pebble shapes.",
    "Exported SVG scales cleanly at any screen size.",
  ],
  goodToKnow: "Shapes are deterministically computed on your computer.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="css-blob-generator"
      title="CSS Blob Generator"
      description="Create organic SVG blobs and soft CSS shapes you can copy or save as SVG."
      accepts={undefined}
    />
  );
}

export const tool: Tool = {
  id: "css-blob-generator",
  name: "CSS Blob Generator",
  category: "design",
  description: "Create organic SVG blobs and soft CSS shapes you can copy or save as SVG.",
  status: "ready",

  keywords: ["blob", "organic shape", "svg", "wave", "css", "background"],
  guide: GUIDE,
  component: Component,
};
