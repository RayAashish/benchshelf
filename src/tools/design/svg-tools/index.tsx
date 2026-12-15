import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "View any SVG vector file and convert it to high-resolution PNG.",
  steps: [
    "Load your .svg file or paste SVG code.",
    "Choose 1x, 2x Retina, or 4x Print scale.",
    "Click Render PNG and save the crisp image.",
  ],
  tips: [
    "2x and 4x renders keep UI icons razor-sharp on HiDPI displays.",
    "Scripts inside SVG markup are stripped before preview.",
  ],
  goodToKnow: "All SVG rendering happens locally on your computer.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="svg-tools"
      title="SVG Viewer"
      description="Preview vector SVGs cleanly and render crisp 1x, 2x, or 4x PNG exports offline."
      accepts={[".svg"]}
    />
  );
}

export const tool: Tool = {
  id: "svg-tools",
  name: "SVG Viewer",
  category: "design",
  description: "Preview vector SVGs cleanly and render crisp 1x, 2x, or 4x PNG exports offline.",
  status: "ready",
  accepts: [".svg"],
  keywords: ["svg viewer", "svg to png", "vector", "scale svg", "export png"],
  guide: GUIDE,
  component: Component,
};
