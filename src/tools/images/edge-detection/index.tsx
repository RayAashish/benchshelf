import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Edge Detection"} />;
}

export const tool: Tool = {
  id: "edge-detection",
  name: "Edge Detection",
  category: "images",
  description: "Edge Detection is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["edge-detection", "edge", "detection", "images", "edge detection"],
  component: PlannedView,
};

export default tool;
