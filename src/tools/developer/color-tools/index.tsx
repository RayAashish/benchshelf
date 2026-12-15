import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Color Picker"} />;
}

export const tool: Tool = {
  id: "color-tools",
  name: "Color Picker",
  category: "developer",
  description: "Color Picker is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["color-tools", "color", "tools", "developer", "color picker"],
  component: PlannedView,
};

export default tool;
