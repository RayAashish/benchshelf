import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Line Counter"} />;
}

export const tool: Tool = {
  id: "line-counter",
  name: "Line Counter",
  category: "text",
  description: "Line Counter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["line-counter", "line", "counter", "text", "line counter"],
  component: PlannedView,
};

export default tool;
