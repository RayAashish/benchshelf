import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Viewer"} />;
}

export const tool: Tool = {
  id: "image-viewer",
  name: "Image Viewer",
  category: "images",
  description: "Image Viewer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-viewer", "image", "viewer", "images", "image viewer"],
  component: PlannedView,
};

export default tool;
