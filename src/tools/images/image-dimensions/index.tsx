import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Dimensions"} />;
}

export const tool: Tool = {
  id: "image-dimensions",
  name: "Image Dimensions",
  category: "images",
  description: "Image Dimensions is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-dimensions", "image", "dimensions", "images", "image dimensions"],
  component: PlannedView,
};

export default tool;
