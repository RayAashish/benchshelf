import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Combine"} />;
}

export const tool: Tool = {
  id: "image-combine",
  name: "Image Combine",
  category: "images",
  description: "Image Combine is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-combine", "image", "combine", "images", "image combine"],
  component: PlannedView,
};

export default tool;
