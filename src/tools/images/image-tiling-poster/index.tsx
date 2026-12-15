import type { Tool } from "../../../core/types";
import { ExtraInteractiveView } from "../../../core/ui";

const GUIDE = {
  whatItDoes: "Turn one large photo into multiple print-ready PNG sheets arranged in a grid.",
  steps: [
    "Drop your high-resolution photo.",
    "Choose 2×2, 3×3, or 4×4 sheets.",
    "Click Create poster tiles ZIP and print each PNG tile.",
  ],
  tips: [
    "Use high-resolution photos so individual tiles look sharp up close.",
    "Files inside the ZIP are named by row and column.",
  ],
  goodToKnow: "All cropping stays locally inside the app.",
};

export function Component() {
  return (
    <ExtraInteractiveView
      toolId="image-tiling-poster"
      title="Poster Tiler"
      description="Split a large photo or artwork into a grid of PNG tiles ready to print as a wall poster."
    />
  );
}

export const tool: Tool = {
  id: "image-tiling-poster",
  name: "Poster Tiler",
  category: "images",
  description:
    "Split a large photo or artwork into a grid of PNG tiles ready to print as a wall poster.",
  status: "ready",
  accepts: [".jpg", ".jpeg", ".png", ".webp"],
  keywords: ["poster tiler", "split image print", "rasterbator offline", "tile grid"],
  guide: GUIDE,
  component: Component,
};
