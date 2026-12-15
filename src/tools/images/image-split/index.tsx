import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Split"} />;
}

export const tool: Tool = {
  id: "image-split",
  name: "Image Split",
  category: "images",
  description: "Image Split is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-split", "image", "split", "images", "image split"],
  component: PlannedView,
};

export default tool;
