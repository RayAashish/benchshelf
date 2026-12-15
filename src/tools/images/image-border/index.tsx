import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Border"} />;
}

export const tool: Tool = {
  id: "image-border",
  name: "Image Border",
  category: "images",
  description: "Image Border is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-border", "image", "border", "images", "image border"],
  component: PlannedView,
};

export default tool;
