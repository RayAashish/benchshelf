import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Split Column"} />;
}

export const tool: Tool = {
  id: "csv-split-column",
  name: "CSV Split Column",
  category: "data",
  description: "CSV Split Column is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-split-column", "csv", "split", "column", "data", "csv split column"],
  component: PlannedView,
};

export default tool;
