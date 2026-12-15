import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Clean and minify SVG vector files without altering visual paths.",
  steps: [
    "Load an .svg file or paste SVG markup.",
    "Click Optimize SVG to remove comments and editor tags.",
    "Save the smaller .svg file.",
  ],
  tips: [
    "Strips Inkscape/Sodipodi metadata and XML comments safely.",
    "Also removes unsafe script tags automatically.",
  ],
  goodToKnow: "Processing runs offline in memory; your original file stays untouched.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="svg-optimizer"
      title="SVG Optimizer"
      description="Strip comments, editor metadata, and redundant whitespace to shrink SVG files offline."
      accepts={[".svg"]}
    />
  );
}

export const tool: Tool = {
  id: "svg-optimizer",
  name: "SVG Optimizer",
  category: "design",
  description:
    "Strip comments, editor metadata, and redundant whitespace to shrink SVG files offline.",
  status: "ready",
  accepts: [".svg"],
  keywords: ["svg optimizer", "minify svg", "compress svg", "clean svg", "svgo"],
  guide: GUIDE,
  component: Component,
};
