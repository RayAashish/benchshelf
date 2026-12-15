import type { Tool } from "../../../core/types";
import { DesignWorkbenchView } from "../../../core/ui";

const GUIDE = {
  whatItDoes:
    "Audit SVG viewBox attributes, element counts, palette hexes, and embedded script tags.",
  steps: [
    "Paste SVG markup or drop an .svg file.",
    "Inspect the live sanitized preview and element count summary.",
    "Save the full JSON audit report if needed.",
  ],
  tips: [
    "Inline <script> or on* event attributes trigger an automatic safety warning.",
    "Use SVG Optimizer next to clean editor metadata.",
  ],
  goodToKnow: "SVG text never executes scripts or loads remote URLs.",
};

export function Component() {
  return (
    <DesignWorkbenchView
      toolId="svg-inspector"
      title="SVG Inspector"
      description="Inspect local SVG structure, dimensions, colors, and inline script safety warnings."
      accepts={[".svg"]}
    />
  );
}

export const tool: Tool = {
  id: "svg-inspector",
  name: "SVG Inspector",
  category: "design",
  description:
    "Inspect local SVG structure, dimensions, colors, and inline script safety warnings.",
  status: "ready",
  accepts: [".svg"],
  keywords: ["svg inspector", "viewBox", "vector", "svg audit", "paths", "colors"],
  guide: GUIDE,
  component: Component,
};
