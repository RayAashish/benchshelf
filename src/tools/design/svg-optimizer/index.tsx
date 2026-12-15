import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"SVG Optimizer"} />;
}

export const tool: Tool = {
  id: "svg-optimizer",
  name: "SVG Optimizer",
  category: "design",
  description: "SVG Optimizer is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["svg-optimizer", "svg", "optimizer", "design", "svg optimizer"],
  component: PlannedView,
};

export default tool;
