import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Invert Image"} />;
}

export const tool: Tool = {
  id: "invert-image",
  name: "Invert Image",
  category: "images",
  description: "Invert Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["invert-image", "invert", "image", "images", "invert image"],
  component: PlannedView,
};

export default tool;
