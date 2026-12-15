import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SVG Inspector"} />;
}

export const tool: Tool = {
  id: "svg-inspector",
  name: "SVG Inspector",
  category: "design",
  description: "SVG Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["svg-inspector", "svg", "inspector", "design", "svg inspector"],
  component: PlannedView,
};

export default tool;
