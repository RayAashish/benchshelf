import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SVG to PNG"} />;
}

export const tool: Tool = {
  id: "svg-to-png",
  name: "SVG to PNG",
  category: "images",
  description: "SVG to PNG is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["svg-to-png", "svg", "to", "png", "images", "svg to png"],
  component: PlannedView,
};

export default tool;
