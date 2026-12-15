import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Filters"} />;
}

export const tool: Tool = {
  id: "image-filters",
  name: "Image Filters",
  category: "images",
  description: "Image Filters is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-filters", "image", "filters", "images", "image filters"],
  component: PlannedView,
};

export default tool;
