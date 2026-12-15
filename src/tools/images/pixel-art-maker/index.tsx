import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Pixel Art Maker"} />;
}

export const tool: Tool = {
  id: "pixel-art-maker",
  name: "Pixel Art Maker",
  category: "images",
  description: "Pixel Art Maker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["pixel-art-maker", "pixel", "art", "maker", "images", "pixel art maker"],
  component: PlannedView,
};

export default tool;
