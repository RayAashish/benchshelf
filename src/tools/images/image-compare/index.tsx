import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Image Compare"} />;
}

export const tool: Tool = {
  id: "image-compare",
  name: "Image Compare",
  category: "images",
  description: "Image Compare is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["image-compare", "image", "compare", "images", "image compare"],
  component: PlannedView,
};

export default tool;
