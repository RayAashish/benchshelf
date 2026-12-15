import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Add Text To Image"} />;
}

export const tool: Tool = {
  id: "add-text-to-image",
  name: "Add Text To Image",
  category: "images",
  description: "Add Text To Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["add-text-to-image", "add", "text", "to", "image", "images", "add text to image"],
  component: PlannedView,
};

export default tool;
