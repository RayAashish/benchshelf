import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image To ASCII"} />;
}

export const tool: Tool = {
  id: "image-to-ascii",
  name: "Image To ASCII",
  category: "images",
  description: "Image To ASCII is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-to-ascii", "image", "to", "ascii", "images", "image to ascii"],
  component: PlannedView,
};

export default tool;
