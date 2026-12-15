import type { Tool } from "../../../core/types";
import { PlannedToolPlaceholder } from "../../../core/ui/PlannedToolPlaceholder";

function PlannedView() {
  return <PlannedToolPlaceholder name={"CSV Merge Columns"} />;
}

export const tool: Tool = {
  id: "csv-merge-columns",
  name: "CSV Merge Columns",
  category: "data",
  description: "CSV Merge Columns is planned for a future release of Benchshelf.",
  status: "planned",
  keywords: ["csv-merge-columns", "csv", "merge", "columns", "data", "csv merge columns"],
  component: PlannedView,
};

export default tool;
