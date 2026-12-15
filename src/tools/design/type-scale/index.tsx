import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Type Scale"} />;
}

export const tool: Tool = {
  id: "type-scale",
  name: "Type Scale",
  category: "design",
  description: "Type Scale is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["type-scale", "type", "scale", "design", "type scale"],
  component: PlannedView,
};

export default tool;
