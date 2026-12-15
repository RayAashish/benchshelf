import type { Tool } from "../../../core/types";
import { ExtraToolsView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Create responsive CSS Grid rules visually with live cell previews.",
  steps: [
    "Adjust columns, rows, and pixel gap.",
    "Inspect the live preview grid.",
    "Copy the generated .grid-layout CSS rule.",
  ],
  tips: [
    "Uses minmax(0, 1fr) so wide code or images never blow out grid columns.",
    "Pair with Spacing Calculator for consistent gaps.",
  ],
  goodToKnow: "Renders cleanly offline.",
};

export function Component() {
  return (
    <ExtraToolsView
      toolId="css-grid-generator"
      title="CSS Grid Generator"
      description="Build responsive multi-column CSS Grid layouts visually and copy clean CSS rules."
    />
  );
}

export const tool: Tool = {
  id: "css-grid-generator",
  name: "CSS Grid Generator",
  category: "design",
  description: "Build responsive multi-column CSS Grid layouts visually and copy clean CSS rules.",
  status: "ready",

  keywords: ["css grid", "grid layout", "columns", "gap", "web layout"],
  guide: GUIDE,
  component: Component,
};
