import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Sort Filter"} />;
}

export const tool: Tool = {
  id: "csv-sort-filter",
  name: "CSV Sort Filter",
  category: "data",
  description: "CSV Sort Filter is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-sort-filter", "csv", "sort", "filter", "data", "csv sort filter"],
  component: PlannedView,
};

export default tool;
