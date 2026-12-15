import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SVG Viewer"} />;
}

export const tool: Tool = {
  id: "svg-tools",
  name: "SVG Viewer",
  category: "design",
  description: "SVG Viewer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["svg-tools", "svg", "tools", "design", "svg viewer"],
  component: PlannedView,
};

export default tool;
