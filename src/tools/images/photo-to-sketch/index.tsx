import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Photo To Sketch"} />;
}

export const tool: Tool = {
  id: "photo-to-sketch",
  name: "Photo To Sketch",
  category: "images",
  description: "Photo To Sketch is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["photo-to-sketch", "photo", "to", "sketch", "images", "photo to sketch"],
  component: PlannedView,
};

export default tool;
