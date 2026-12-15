import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Circle Crop"} />;
}

export const tool: Tool = {
  id: "circle-crop",
  name: "Circle Crop",
  category: "images",
  description: "Circle Crop is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["circle-crop", "circle", "crop", "images", "circle crop"],
  component: PlannedView,
};

export default tool;
