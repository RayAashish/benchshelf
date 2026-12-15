import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Social Text Counter"} />;
}

export const tool: Tool = {
  id: "social-count",
  name: "Social Text Counter",
  category: "social",
  description: "Social Text Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["social-count", "social", "count", "social text counter"],
  component: PlannedView,
};

export default tool;
