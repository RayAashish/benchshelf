import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Font Inspector"} />;
}

export const tool: Tool = {
  id: "font-inspector",
  name: "Font Inspector",
  category: "design",
  description: "Font Inspector is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["font-inspector", "font", "inspector", "design", "font inspector"],
  component: PlannedView,
};

export default tool;
