import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"Sepia Filter"} />;
}

export const tool: Tool = {
  id: "sepia-filter",
  name: "Sepia Filter",
  category: "images",
  description: "Sepia Filter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["sepia-filter", "sepia", "filter", "images", "sepia filter"],
  component: PlannedView,
};

export default tool;
