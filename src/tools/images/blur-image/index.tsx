import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Blur Image"} />;
}

export const tool: Tool = {
  id: "blur-image",
  name: "Blur Image",
  category: "images",
  description: "Blur Image is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["blur-image", "blur", "image", "images", "blur image"],
  component: PlannedView,
};

export default tool;
