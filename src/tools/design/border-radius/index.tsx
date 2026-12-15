import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Border Radius"} />;
}

export const tool: Tool = {
  id: "border-radius",
  name: "Border Radius",
  category: "design",
  description: "Border Radius is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["border-radius", "border", "radius", "design", "border radius"],
  component: PlannedView,
};

export default tool;
