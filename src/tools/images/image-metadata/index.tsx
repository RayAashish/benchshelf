import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Metadata"} />;
}

export const tool: Tool = {
  id: "image-metadata",
  name: "Image Metadata",
  category: "images",
  description: "Image Metadata is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-metadata", "image", "metadata", "images", "image metadata"],
  component: PlannedView,
};

export default tool;
