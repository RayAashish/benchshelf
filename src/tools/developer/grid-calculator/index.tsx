import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"8px Grid Calculator"} />;
}

export const tool: Tool = {
  id: "grid-calculator",
  name: "8px Grid Calculator",
  category: "developer",
  description: "8px Grid Calculator is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["grid-calculator", "grid", "calculator", "developer", "8px grid calculator"],
  component: PlannedView,
};

export default tool;
