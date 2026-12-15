import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Sharpen Image"} />;
}

export const tool: Tool = {
  id: "sharpen-image",
  name: "Sharpen Image",
  category: "images",
  description: "Sharpen Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sharpen-image", "sharpen", "image", "images", "sharpen image"],
  component: PlannedView,
};

export default tool;
