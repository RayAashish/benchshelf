import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Weighted Average"} />;
}

export const tool: Tool = {
  id: "weighted-average",
  name: "Weighted Average",
  category: "utilities",
  description: "Weighted Average is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["weighted-average", "weighted", "average", "utilities", "weighted average"],
  component: PlannedView,
};

export default tool;
