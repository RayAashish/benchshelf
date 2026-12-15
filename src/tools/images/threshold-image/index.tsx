import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Threshold Image"} />;
}

export const tool: Tool = {
  id: "threshold-image",
  name: "Threshold Image",
  category: "images",
  description: "Threshold Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["threshold-image", "threshold", "image", "images", "threshold image"],
  component: PlannedView,
};

export default tool;
