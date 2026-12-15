import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Effects"} />;
}

export const tool: Tool = {
  id: "image-effects",
  name: "Image Effects",
  category: "images",
  description: "Image Effects is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-effects", "image", "effects", "images", "image effects"],
  component: PlannedView,
};

export default tool;
