import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Flip"} />;
}

export const tool: Tool = {
  id: "image-flip",
  name: "Image Flip",
  category: "images",
  description: "Image Flip is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-flip", "image", "flip", "images", "image flip"],
  component: PlannedView,
};

export default tool;
