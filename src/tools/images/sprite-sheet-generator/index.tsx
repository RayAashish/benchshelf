import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Sprite Sheet Generator"} />;
}

export const tool: Tool = {
  id: "sprite-sheet-generator",
  name: "Sprite Sheet Generator",
  category: "images",
  description: "Sprite Sheet Generator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: [
    "sprite-sheet-generator",
    "sprite",
    "sheet",
    "generator",
    "images",
    "sprite sheet generator",
  ],
  component: PlannedView,
};

export default tool;
